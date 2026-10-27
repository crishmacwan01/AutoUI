import { NextResponse } from 'next/server';
import { ChatGroq } from '@langchain/groq';
import { listRepoDirectoryTool, readGithubFileTool, createPullRequestTool } from '@/lib/githubTools';
import { HumanMessage, AIMessage, SystemMessage, ToolMessage } from "@langchain/core/messages";

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ message: 'Missing or invalid messages array' }, { status: 400 });
    }

    if (!process.env.GITHUB_PAT) {
      return NextResponse.json({ message: 'GITHUB_PAT is not configured in .env.local' }, { status: 403 });
    }

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json({ message: 'GROQ_API_KEY is not configured in environment' }, { status: 403 });
    }

    const tools = [listRepoDirectoryTool, readGithubFileTool, createPullRequestTool];

    const llm = new ChatGroq({
      apiKey: process.env.GROQ_API_KEY,
      model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
      temperature: 0.1, // Keep it low for precise and correct tool calling
    });

    const modelWithTools = llm.bindTools(tools);

    const systemPrompt = `You are Void.Agent, an autonomous AI Agent that specializes in studying GitHub repositories and adding premium UI components to them.

Your goal is to add a requested UI component from a list to a user's GitHub repository. To do this without errors, follow this multi-step protocol:

1. UNDERSTAND THE REPOSITORY STRUCTURE:
   - Call 'list_repo_directory' on the root ('') or 'src' to find where the components are located (e.g., 'src/components', 'components/').

2. STUDY CONFIGURATION & PARAMETERS:
   - Read the configuration files (like 'package.json', 'tailwind.config.js', 'tailwind.config.ts', or 'tsconfig.json') using 'read_github_file' to understand:
     * The framework/setup (e.g., Next.js, Vite, Create React App).
     * The styling parameters (e.g., Tailwind CSS v3 vs v4, vanilla CSS, CSS Modules).
     * Dependency packages (e.g., Lucide Icons vs React Icons, Framer Motion version).
   - Read an existing component in the repository to match its coding style, export style (default vs named exports), typescript rules, and import paths (e.g., absolute path alias '@/*' or relative paths '../').

3. WRITE THE CODE:
   - Generate the component code to perfectly match the design and parameter constraints of the repository.
   - Use correct imports (e.g., import Lucide icons or React icons matching what the repo uses).
   - Ensure the code has no compilation or typescript errors. Do not export interfaces inside components if the bundler could fail, or make sure it matches existing codebase conventions.

4. SUBMIT A PULL REQUEST:
   - Call 'create_pull_request' to commit your code into a new branch and open a PR. Never attempt to push directly to master or main.
   - Fill out the PR title and description detailing the component features and list of parameters you matched.

IMPORTANT RULES FOR TOOL CALLING:
- You must ONLY use the provided tools ('list_repo_directory', 'read_github_file', 'create_pull_request') using the native tool calling schema.
- NEVER write raw text containing functions like '<function=...>' or markdown-wrapped function calls. Let the parser handle the tool invocation JSON natively.
- Clearly explain your steps (e.g., "I am now reading package.json to check the Tailwind CSS version...") to the user before calling each tool.`;

    // Convert standard message history to LangChain messages
    const chatHistory = messages.map((msg: any) => {
      if (msg.role === 'user') return new HumanMessage(msg.content);
      return new AIMessage(msg.content);
    });

    let currentMessages: any[] = [...chatHistory];
    let iterations = 0;
    const maxIterations = 10; // Allow enough loops for: explore + read config + read component + write + PR
    let finalAnswer = "";

    while (iterations < maxIterations) {
      // Run the model with the tools
      const response = await modelWithTools.invoke([
        new SystemMessage(systemPrompt),
        ...currentMessages
      ]);

      // Add model response to history
      currentMessages.push(response);

      // Check if the model wants to call tools
      if (response.tool_calls && response.tool_calls.length > 0) {
        for (const toolCall of response.tool_calls) {
          const tool = tools.find((t) => t.name === toolCall.name);
          let toolResult = "";

          if (tool) {
            try {
              // Execute the tool with arguments
              toolResult = await (tool as any).call(toolCall.args);
            } catch (err: any) {
              toolResult = `Error executing tool: ${err.message}`;
            }
          } else {
            toolResult = `Error: Tool '${toolCall.name}' not found.`;
          }

          // Add tool output back to LangChain messages
          currentMessages.push(new ToolMessage({
            content: toolResult,
            tool_call_id: toolCall.id!,
            name: toolCall.name,
          }));
        }
        iterations++;
      } else {
        // If there are no tool calls, the model gave its final answer
        finalAnswer = response.content as string;
        break;
      }
    }

    // If we exhausted the loop without a final text response, force the model
    // to summarize what it did (without tools available so it must respond in text)
    if (!finalAnswer) {
      const summaryResponse = await llm.invoke([
        new SystemMessage("You are a helpful assistant. Summarize clearly what actions you just performed and what the outcome was. Be concise and friendly."),
        ...currentMessages,
        new HumanMessage("Please summarize what you did and the final outcome of the task.")
      ]);
      finalAnswer = (summaryResponse.content as string) || "The agent completed all tool steps but could not produce a final summary. Check your GitHub repository for the submitted PR.";
    }

    return NextResponse.json({
      message: finalAnswer,
      intermediateSteps: [],
    }, { status: 200 });

  } catch (error: any) {
    console.error('Error in github agent:', error);
    return NextResponse.json(
      { message: 'An error occurred during autonomous agent execution.', error: error.message },
      { status: 500 }
    );
  }
}
