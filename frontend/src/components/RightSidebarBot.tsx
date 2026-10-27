"use client";

import React, { useState, useEffect, useRef } from "react";
import { Bot, X, Send, Settings, Sparkles, Loader2, User, GitBranch } from "lucide-react";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export default function RightSidebarBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isAutoMode, setIsAutoMode] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: "I'm Void.Agent, specialized in UI components. Toggle 'Autonomous Git Mode' if you want me to read your GitHub repo and submit PRs automatically!"
    }
  ]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.classList.add('right-sidebar-open');
    } else {
      document.body.classList.remove('right-sidebar-open');
    }
  }, [isOpen]);

  useEffect(() => {
    const handleOpenAgent = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      setIsOpen(true);
      setIsAutoMode(true);
      if (detail?.componentName) {
        setInput(`Study the repo and add the generated component "${detail.componentName}" using this code:\n\n${detail.code || ''}`);
      }
    };
    window.addEventListener('open-git-agent', handleOpenAgent as EventListener);
    return () => window.removeEventListener('open-git-agent', handleOpenAgent as EventListener);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSubmit = async (e?: React.FormEvent | React.KeyboardEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    
    const newMessages = [...messages, { role: "user" as const, content: userMessage }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const endpoint = isAutoMode ? "/api/agent/github" : "/api/agent/chat";
      
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });

      const data = await res.json();
      
      if (res.ok && data.message) {
        setMessages((prev) => [...prev, { role: "assistant", content: data.message }]);
      } else {
        setMessages((prev) => [...prev, { role: "assistant", content: data.message || "Sorry, I encountered an error." }]);
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) => [...prev, { role: "assistant", content: "Sorry, I encountered a network error." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed top-1/2 right-0 -translate-y-1/2 z-50 bg-surface border border-r-0 border-border p-2 py-4 rounded-l-xl text-foreground/70 hover:text-primary hover:bg-surface-hover shadow-[auto_-5px_15px_rgba(0,0,0,0.3)] transition-all flex flex-col items-center gap-2 group backdrop-blur-md"
        >
          <Bot size={24} className="group-hover:scale-110 transition-transform text-primary" />
          <span className="[writing-mode:vertical-lr] text-xs font-semibold uppercase tracking-widest mt-2 origin-center rotate-180">
            Agent
          </span>
        </button>
      )}

      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-[90] backdrop-blur-sm lg:hidden transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      <div 
        className={`fixed top-0 right-0 z-[100] h-screen w-[85vw] sm:w-[450px] glass-panel border-l border-border flex flex-col shadow-[-20px_0_40px_rgba(0,0,0,0.5)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex flex-col border-b border-white/5 bg-black/40">
          <div className="flex items-center justify-between p-5">
            <div className="flex items-center gap-3">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary shadow-lg">
                <Sparkles size={20} className="text-white" />
                <div className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-background bg-green-500" />
              </div>
              <div>
                <h3 className="font-semibold text-base leading-tight tracking-tight">Void.Agent</h3>
                <p className="text-xs text-foreground/50">Next-Gen UI Assistant</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button className="p-2 rounded-lg text-foreground/50 hover:bg-white/10 hover:text-foreground transition-colors">
                <Settings size={18} />
              </button>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-lg text-foreground/50 hover:bg-white/10 hover:text-foreground transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Toggle Auto Mode */}
          <div className="px-5 pb-4 flex justify-between items-center">
            <div className="flex items-center gap-2 text-xs font-medium text-foreground/70">
              <GitBranch size={14} className={isAutoMode ? "text-secondary" : ""} />
              Autonomous Git Mode
            </div>
            <button
              onClick={() => setIsAutoMode(!isAutoMode)}
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-secondary focus:ring-offset-2 focus:ring-offset-background ${
                isAutoMode ? 'bg-secondary' : 'bg-white/10'
              }`}
            >
              <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                isAutoMode ? 'translate-x-5' : 'translate-x-1'
              }`} />
            </button>
          </div>
        </div>

        {/* Chat / Content Area */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-6 bg-background/30 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          
          <div className="flex flex-col gap-1 items-center justify-center py-8 text-center text-foreground/50 shrink-0">
            <Bot size={40} className="mb-2 opacity-50" />
            <p className="text-sm">Void Core initialized.</p>
          </div>

          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-4 max-w-[90%] fade-in ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex shrink-0 items-center justify-center border mt-1 ${
                msg.role === 'user' 
                  ? 'bg-secondary/20 text-secondary border-secondary/30' 
                  : 'bg-primary/20 text-primary border-primary/30'
              }`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={`p-4 rounded-2xl text-sm shadow-sm leading-relaxed whitespace-pre-wrap break-words ${
                msg.role === 'user' 
                  ? 'bg-secondary/10 border border-secondary/20 rounded-tr-sm text-foreground/90' 
                  : 'bg-surface border border-white/10 rounded-tl-sm text-foreground/80'
              }`}>
                {msg.content}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-4 max-w-[90%] fade-in">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex shrink-0 items-center justify-center text-primary border border-primary/30 mt-1">
                <Bot size={16} />
              </div>
              <div className="bg-surface border border-white/10 p-4 rounded-2xl rounded-tl-sm text-sm text-foreground/80 flex items-center gap-2">
                <Loader2 size={16} className="animate-spin text-primary" />
                <span>{isAutoMode ? 'Analyzing Repo & Executing Tools...' : 'Thinking...'}</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-white/5 bg-black/60 backdrop-blur-xl">
          <form onSubmit={handleSubmit} className="relative flex items-end group">
            <textarea 
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = `${Math.min(e.target.scrollHeight, 200)}px`;
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              placeholder={isAutoMode ? "E.g., Read /src and add a Footer component..." : "Ask anything..."}
              disabled={isLoading}
              className="w-full bg-black/40 border border-white/10 rounded-xl py-3.5 pl-4 pr-12 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 disabled:opacity-60 transition-all text-foreground shadow-inner resize-none overflow-y-auto"
              style={{ minHeight: '48px', maxHeight: '200px' }}
            />
            <button 
              type="submit"
              disabled={!input.trim() || isLoading}
              className="absolute right-2 bottom-[8px] p-2 rounded-lg bg-primary/20 text-primary hover:bg-primary hover:text-white transition-all disabled:opacity-50 disabled:hover:bg-primary/20 disabled:hover:text-primary flex items-center justify-center"
            >
              <Send size={16} />
            </button>
          </form>
          <div className="text-[10px] text-center text-foreground/40 mt-3 font-mono">
            {isAutoMode ? 'Powered by LangChain Agents + Octokit' : 'Powered by Llama 3 via Groq'}
          </div>
        </div>
      </div>
    </>
  );
}
