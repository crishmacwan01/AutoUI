import { NextResponse } from 'next/server';
import { ChatGroq } from '@langchain/groq';
import { listRepoDirectoryTool, readGithubFileTool, createPullRequestTool, cleanRepoParams } from '@/lib/githubTools';
import { HumanMessage, AIMessage, SystemMessage, ToolMessage } from "@langchain/core/messages";

export async function POST(req: Request) {
  try {
    const { messages, targetRepo, componentName, componentCode } = await req.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ message: 'Missing or invalid messages array' }, { status: 400 });
    }

    if (!process.env.GITHUB_PAT) {
      return NextResponse.json({ message: 'GITHUB_PAT is not configured in .env.local' }, { status: 403 });
    }

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json({ message: 'GROQ_API_KEY is not configured in environment' }, { status: 403 });
    }

    // Parse target repo if provided
    let repoContext = "";
    if (targetRepo) {
      if (typeof targetRepo === 'string') {
        const { owner, repo } = cleanRepoParams(targetRepo, '');
        if (owner && repo) {
          repoContext = `Target Repository: owner="${owner}", repo="${repo}". ALWAYS use owner="${owner}" and repo="${repo}" for your tool calls.`;
        }
      } else if (targetRepo.owner && targetRepo.repo) {
        const { owner, repo } = cleanRepoParams(targetRepo.owner, targetRepo.repo);
        repoContext = `Target Repository: owner="${owner}", repo="${repo}". ALWAYS use owner="${owner}" and repo="${repo}" for your tool calls.`;
      }
    }

    let componentContext = "";
    if (componentName) {
      componentContext += `\nDesignated UI Component: "${componentName}"`;
    }
    if (componentCode && componentCode.trim().length > 0) {
      const safeCode = componentCode.length > 4000 ? componentCode.slice(0, 4000) + '\n// ...' : componentCode;
      componentContext += `\nDesignated Component Starter Code:\n\`\`\`tsx\n${safeCode}\n\`\`\``;
    }

    const tools = [listRepoDirectoryTool, readGithubFileTool, createPullRequestTool];

    const llm = new ChatGroq({
      apiKey: process.env.GROQ_API_KEY,
      model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
      temperature: 0.1, // Low temperature for deterministic tool calls
    });

    const modelWithTools = llm.bindTools(tools);

    const systemPrompt = `You are Void.Agent, an autonomous AI Agent specializing in reading GitHub repositories, analyzing them, and pushing designated UI components via Pull Requests.

${repoContext ? repoContext + '\n' : ''}${componentContext ? componentContext + '\n' : ''}
Your mission is to add the requested or designated UI component to the user's GitHub repository. To do this with zero errors, execute this multi-step protocol:

1. EXPLORE THE REPOSITORY:
   - Call 'list_repo_directory' on root ('') and 'src' or 'components' to find where UI components are placed (e.g., 'src/components', 'components/ui', etc.).

2. STUDY TECH STACK & CONVENTIONS:
   - Use 'read_github_file' to inspect 'package.json', 'tsconfig.json', or styling configs (e.g., 'tailwind.config.ts').
   - Check which icon library is installed (e.g. 'lucide-react', 'react-icons'), styling setup (Tailwind v3 vs v4, CSS modules), and import aliases (like '@/*').
   - Read an existing component to adopt the same style, imports, and export conventions.

3. ADAPT & CRAFT THE COMPONENT:
   - Write clean, production-ready TSX matching the repo's exact dependencies and path aliases.
   - Do NOT introduce uninstalled packages.

4. CREATE PULL REQUEST:
   - Call 'create_pull_request' to commit the component to a new branch and open a PR.
   - Specify a meaningful commit message, PR title, and detailed PR description.
   - When the tool returns the PR URL, make sure to include the full PR URL in your final response!

IMPORTANT RULES:
- Use native tool calls only. Never write raw JSON or pseudocode.
- If the repository has not been specified yet, politely ask the user which repository (owner/name) they would like to target.
- When the PR is created, congratulate the user and provide the direct clickable link to the GitHub PR.`;

    // Convert standard message history to LangChain messages
    const chatHistory = messages.map((msg: any) => {
      if (msg.role === 'user') return new HumanMessage(msg.content);
      return new AIMessage(msg.content);
    });

    let currentMessages: any[] = [...chatHistory];
    let iterations = 0;
    const maxIterations = 10;
    let finalAnswer = "";
    const intermediateSteps: Array<{
      tool: string;
      args: Record<string, any>;
      summary: string;
      resultPreview: string;
    }> = [];
    let detectedPrUrl: string | null = null;

    while (iterations < maxIterations) {
      const response = await modelWithTools.invoke([
        new SystemMessage(systemPrompt),
        ...currentMessages
      ]);

      currentMessages.push(response);

      if (response.tool_calls && response.tool_calls.length > 0) {
        for (const toolCall of response.tool_calls) {
          const tool = tools.find((t) => t.name === toolCall.name);
          let toolResult = "";

          if (tool) {
            try {
              toolResult = await (tool as any).call(toolCall.args);
            } catch (err: any) {
              toolResult = `Error executing tool: ${err.message}`;
            }
          } else {
            toolResult = `Error: Tool '${toolCall.name}' not found.`;
          }

          // Check if PR URL was returned
          const prMatch = toolResult.match(/https:\/\/github\.com\/[^\s/]+\/[^\s/]+\/pull\/\d+/);
          if (prMatch) {
            detectedPrUrl = prMatch[0];
          }

          // Generate human-friendly step summary
          let summary = `Called ${toolCall.name}`;
          if (toolCall.name === 'list_repo_directory') {
            summary = `Browsed directory: "${toolCall.args.path || 'root'}"`;
          } else if (toolCall.name === 'read_github_file') {
            summary = `Inspected file: "${toolCall.args.path}"`;
          } else if (toolCall.name === 'create_pull_request') {
            summary = `Opened Pull Request for "${toolCall.args.filePath}"`;
          }

          intermediateSteps.push({
            tool: toolCall.name,
            args: toolCall.args,
            summary,
            resultPreview: toolResult.length > 300 ? toolResult.slice(0, 300) + '...' : toolResult,
          });

          currentMessages.push(new ToolMessage({
            content: toolResult,
            tool_call_id: toolCall.id!,
            name: toolCall.name,
          }));
        }
        iterations++;
      } else {
        finalAnswer = response.content as string;
        break;
      }
    }

    if (!finalAnswer) {
      const summaryResponse = await llm.invoke([
        new SystemMessage("You are Void.Agent. Summarize clearly what actions you just completed and the final outcome (include the PR link if one was created)."),
        ...currentMessages,
        new HumanMessage("Please provide a concise summary of the steps performed and the final result.")
      ]);
      finalAnswer = (summaryResponse.content as string) || "The agent completed all repository actions. Check your repository for the opened Pull Request.";
    }

    // Try extracting PR URL from final answer if not found yet
    if (!detectedPrUrl) {
      const prMatch = finalAnswer.match(/https:\/\/github\.com\/[^\s/]+\/[^\s/]+\/pull\/\d+/);
      if (prMatch) {
        detectedPrUrl = prMatch[0];
      }
    }

    return NextResponse.json({
      message: finalAnswer,
      intermediateSteps,
      prUrl: detectedPrUrl,
    }, { status: 200 });

  } catch (error: any) {
    console.error('Error in github agent:', error);
    return NextResponse.json(
      { message: 'An error occurred during autonomous agent execution.', error: error.message },
      { status: 500 }
    );
  }
}
