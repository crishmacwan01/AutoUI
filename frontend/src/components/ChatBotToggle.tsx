"use client";

import React, { useState } from "react";
import { Bot, X, Send } from "lucide-react";

export default function ChatBotToggle() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 z-50 p-4 rounded-full bg-primary text-white shadow-[0_0_20px_rgba(79,70,229,0.5)] hover:shadow-[0_0_30px_rgba(79,70,229,0.7)] transition-all transform hover:scale-110 focus:outline-none ${isOpen ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"}`}
      >
        <Bot size={28} />
      </button>

      {/* Chat Window */}
      <div 
        className={`fixed bottom-6 right-6 z-50 w-[90vw] md:w-[400px] h-[550px] max-h-[80vh] flex flex-col glass-panel rounded-2xl overflow-hidden shadow-2xl transition-all duration-300 origin-bottom-right ${isOpen ? "scale-100 opacity-100 translate-y-0" : "scale-0 opacity-0 translate-y-10 pointer-events-none"}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-black/40 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-primary/20 text-primary">
              <Bot size={20} />
            </div>
            <div>
              <h3 className="font-semibold text-sm">Void AI Agent</h3>
              <p className="text-xs text-green-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span>
                Online
              </p>
            </div>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="p-2 rounded-full text-foreground/50 hover:bg-white/10 hover:text-foreground transition-colors focus:outline-none"
          >
            <X size={20} />
          </button>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-background/50">
          <div className="flex gap-3 max-w-[85%]">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex flex-shrink-0 items-center justify-center text-primary mt-1">
              <Bot size={16} />
            </div>
            <div className="bg-surface border border-border p-3 rounded-2xl rounded-tl-none text-sm text-foreground/90 shadow-sm">
              Hello! I am the Void AI Agent. The LLM integration is coming soon. How can I help you design components today?
            </div>
          </div>
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-border bg-black/40 backdrop-blur-md">
          <div className="relative flex items-center">
            <input 
              type="text"
              placeholder="Ask the AI agent..."
              disabled
              className="w-full bg-surface border border-border rounded-full py-3 pl-4 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50 transition-all text-foreground"
            />
            <button 
              disabled
              className="absolute right-2 p-2 rounded-full bg-primary/20 text-primary hover:bg-primary hover:text-white transition-colors disabled:opacity-50 disabled:hover:bg-primary/20 disabled:hover:text-primary focus:outline-none"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
