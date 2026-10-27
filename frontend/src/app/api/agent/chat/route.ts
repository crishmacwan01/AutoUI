import { NextResponse } from 'next/server';
import { ChatGroq } from '@langchain/groq';
import { HumanMessage, SystemMessage, AIMessage } from '@langchain/core/messages';

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ message: 'Missing or invalid messages array' }, { status: 400 });
    }

    const model = new ChatGroq({
      apiKey: process.env.GROQ_API_KEY,
      model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
      temperature: 0.7, // Higher temperature for chat conversational variety
    });

    // Convert OpenAI-style message objects to LangChain message classes
    const langchainMessages = [
      new SystemMessage(
        "You are Void.Agent, a highly capable AI assistant specialized in modern web development, React, UI design, and TailwindCSS. " +
        "Your goal is to help users build stunning user interfaces. " +
        "You are integrated into a Neural Hub dashboard. " +
        "Keep your responses concise, helpful, and technically accurate."
      ),
      ...messages.map((msg: { role: string; content: string }) => {
        if (msg.role === 'user') return new HumanMessage(msg.content);
        if (msg.role === 'assistant') return new AIMessage(msg.content);
        return new HumanMessage(msg.content); // Fallback
      })
    ];

    const response = await model.invoke(langchainMessages);

    return NextResponse.json({
      message: response.content
    }, { status: 200 });

  } catch (error: any) {
    console.error('Error in agent chat:', error);
    return NextResponse.json(
      { message: 'An error occurred during chat.', error: error.message },
      { status: 500 }
    );
  }
}
