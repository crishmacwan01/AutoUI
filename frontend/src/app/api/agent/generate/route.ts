import { NextResponse } from 'next/server';
import { ChatGroq } from '@langchain/groq';
import { PromptTemplate } from '@langchain/core/prompts';
import { saveComponentLocally, getComponentRAGContext } from '@/lib/ragStore';
import { v4 as uuidv4 } from 'uuid';

export async function POST(req: Request) {
  try {
    const { prompt, componentName, description, currentCode } = await req.json();

    if (!prompt) {
      return NextResponse.json(
        { message: 'Missing required field: prompt' },
        { status: 400 }
      );
    }

    const targetName = componentName || 'GeneratedUI';

    // Initialize model on Groq
    const model = new ChatGroq({
      apiKey: process.env.GROQ_API_KEY,
      model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
      temperature: 0.2,
    });

    // Retrieve token-efficient RAG context matching the prompt
    const ragContext = getComponentRAGContext(prompt);

    const isModification = Boolean(currentCode && currentCode.trim().length > 20);
    const safeCurrentCode = isModification && currentCode.length > 2500 
      ? currentCode.slice(0, 2500) + '\n// ...' 
      : currentCode;

    const template = `You are a Principal Frontend UI Engineer specializing in React, TailwindCSS, and Lucide Icons.
${isModification 
  ? `The user wants to modify their existing component code according to this instruction: "${prompt}".
Existing Component Code:
\`\`\`tsx
${safeCurrentCode}
\`\`\``
  : `The user wants to build a new component based on this prompt: "${prompt}".
Component Name: ${targetName}`
}

Reference Component Library for style and token guidelines:
${ragContext}

CRITICAL RULES:
1. Return ONLY the raw TSX code. Do NOT wrap in \`\`\`tsx markdown fences or add conversational text.
2. The component MUST be visually complete, self-contained, and stunning on its own.
3. If this is a container (like a scrollbar, card, accordion, or layout), INCLUDE rich demo items/mock content inside it by default so it immediately renders visibly and beautifully in the preview without needing external children.
4. Use ONLY standard TailwindCSS utility classes or standard inline style objects. NEVER use \`<style jsx>\` or external CSS-in-JS.
5. You can import icons from 'lucide-react' (e.g. \`import { ArrowRight, Check, Sparkles, ChevronDown } from 'lucide-react'\`).
6. Export the component as default or named export matching ${targetName}.`;

    const response = await model.invoke(template);

    // Clean up code block formatting if the LLM adds it
    let code = (response.content as string).trim();
    code = code.replace(/^```(?:tsx|typescript|jsx|javascript)?\s*\n?/i, '');
    code = code.replace(/\n?```\s*$/i, '');
    code = code.trim();

    // Generate a quick friendly summary of what was built
    let summary = `Generated ${targetName} with responsive Tailwind styling and interactive states.`;
    if (prompt.toLowerCase().includes('scroll')) {
      summary = `Created a sleek custom scrollbar container with smooth scrolling, styled track/thumb, and sample scrollable cards.`;
    } else if (prompt.toLowerCase().includes('button')) {
      summary = `Created interactive button component with hover animations and modern glassmorphic accents.`;
    } else if (prompt.toLowerCase().includes('card') || prompt.toLowerCase().includes('auth')) {
      summary = `Created a modern UI card with responsive layout and glassmorphism styling.`;
    }

    const componentId = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : uuidv4();

    // Save locally
    saveComponentLocally({
      id: componentId,
      name: targetName,
      description: description || summary,
      filename: `${targetName}.tsx`,
      code: code,
      tags: ['ai-generated', 'groq'],
    });

    return NextResponse.json({
      message: 'Component generated and saved locally successfully!',
      summary,
      component: {
        id: componentId,
        name: targetName,
        code: code,
      }
    }, { status: 201 });

  } catch (error: any) {
    console.error('Error generating component:', error);
    return NextResponse.json(
      { message: 'An error occurred during component generation.', error: error.message },
      { status: 500 }
    );
  }
}
