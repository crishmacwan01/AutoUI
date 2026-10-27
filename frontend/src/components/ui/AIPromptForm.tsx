"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Sparkles, Bot, User, Code2, RefreshCw } from 'lucide-react';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

interface AIPromptFormProps {
  onGenerate: (prompt: string) => Promise<{ success: boolean; message: string }>;
  isLoading: boolean;
}

const PRESET_SUGGESTIONS = [
  "Custom Styled Scrollbar with Cards",
  "Glassmorphic Login Form",
  "Modern SaaS Pricing Table",
  "Interactive Bento Grid"
];

export default function AIPromptForm({ onGenerate, isLoading }: AIPromptFormProps) {
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'assistant',
      text: "👋 Welcome! I'm Void UI Agent. Tell me what component you want to build, and I will generate the complete TSX code and live preview in real time.",
      timestamp: 'Just now'
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = async (customPrompt?: string) => {
    const textToSend = (customPrompt || prompt).trim();
    if (!textToSend || isLoading) return;

    // Immediately clear input box
    setPrompt('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);

    const result = await onGenerate(textToSend);

    const assistantMsg: ChatMessage = {
      id: `assistant-${Date.now()}`,
      sender: 'assistant',
      text: result.message || (result.success ? "I've generated the component! Preview it on the right." : "Failed to generate component."),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, assistantMsg]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0a0a0c]/80 backdrop-blur-xl border-r border-white/5">
      
      {/* Top Header */}
      <div className="p-4 border-b border-white/5 bg-[#111116] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-primary/20 text-primary border border-primary/30">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white tracking-wide uppercase">AI Component Chat</h3>
            <p className="text-[10px] text-foreground/50 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Online • Ready for instructions
            </p>
          </div>
        </div>
      </div>
      
      {/* Messages Thread */}
      <div className="flex-1 p-4 overflow-y-auto custom-scrollbar flex flex-col gap-3.5">
        {messages.map((msg) => (
          <div 
            key={msg.id}
            className={`flex gap-2.5 max-w-[90%] ${
              msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
            }`}
          >
            <div className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 text-xs shadow-sm ${
              msg.sender === 'user'
                ? 'bg-gradient-to-br from-primary to-secondary text-white'
                : 'bg-white/10 text-primary border border-white/10'
            }`}>
              {msg.sender === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
            </div>

            <div className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
              msg.sender === 'user'
                ? 'bg-primary text-white rounded-tr-none shadow-md shadow-primary/20 font-medium'
                : 'bg-white/5 border border-white/10 text-foreground/90 rounded-tl-none shadow-sm backdrop-blur-sm'
            }`}>
              <p className="whitespace-pre-wrap break-words">{msg.text}</p>
              <span className={`block text-[9px] mt-1.5 ${
                msg.sender === 'user' ? 'text-white/60 text-right' : 'text-foreground/40'
              }`}>
                {msg.timestamp}
              </span>
            </div>
          </div>
        ))}

        {/* Loading Indicator in Chat */}
        {isLoading && (
          <div className="flex items-center gap-2.5 mr-auto">
            <div className="w-7 h-7 rounded-xl bg-white/10 text-primary border border-white/10 flex items-center justify-center shrink-0">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div className="p-3.5 rounded-2xl rounded-tl-none bg-white/5 border border-white/10 flex items-center gap-2 text-xs text-foreground/70">
              <Loader2 className="w-3.5 h-3.5 text-primary animate-spin" />
              <span>Generating component & live preview...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompt Suggestions */}
      {messages.length <= 3 && !isLoading && (
        <div className="px-4 pb-2">
          <p className="text-[10px] uppercase font-bold text-foreground/40 mb-2 tracking-wider">Quick Suggestions</p>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_SUGGESTIONS.map((preset) => (
              <button
                key={preset}
                onClick={() => handleSubmit(preset)}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-foreground/70 hover:text-white transition-all text-left"
              >
                + {preset}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Box */}
      <div className="p-3 border-t border-white/5 bg-[#111116]/90 backdrop-blur-md">
        <div className="relative flex items-end bg-black/50 border border-white/10 rounded-xl focus-within:border-primary/50 transition-all p-1.5">
          <textarea
            ref={textareaRef}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type instructions or component idea..."
            className="w-full bg-transparent p-2 pr-10 text-xs text-white placeholder:text-foreground/40 focus:outline-none resize-none max-h-24 custom-scrollbar"
            rows={2}
            disabled={isLoading}
          />
          <button
            type="button"
            onClick={() => handleSubmit()}
            disabled={!prompt.trim() || isLoading}
            className="absolute bottom-2.5 right-2.5 p-2 bg-gradient-to-r from-primary to-secondary text-white rounded-lg hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md active:scale-95"
            title="Send (Enter)"
          >
            {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          </button>
        </div>
        <p className="text-[9px] text-foreground/40 mt-1.5 text-center">
          Press <span className="text-foreground/70 font-mono">Enter</span> to send, <span className="text-foreground/70 font-mono">Shift+Enter</span> for new line
        </p>
      </div>
    </div>
  );
}
