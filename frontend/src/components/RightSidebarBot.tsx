"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  Bot, 
  X, 
  Send, 
  Sparkles, 
  Loader2, 
  User, 
  GitBranch, 
  GitPullRequest, 
  FolderGit2, 
  CheckCircle2, 
  ExternalLink, 
  ChevronDown, 
  ChevronUp, 
  Code2, 
  RefreshCw 
} from "lucide-react";

interface IntermediateStep {
  tool: string;
  args: Record<string, any>;
  summary: string;
  resultPreview: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  intermediateSteps?: IntermediateStep[];
  prUrl?: string | null;
}

interface AttachedComponent {
  name: string;
  code: string;
}

interface GithubRepo {
  id: number;
  name: string;
  full_name: string;
  private: boolean;
  default_branch: string;
}

export default function RightSidebarBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isAutoMode, setIsAutoMode] = useState(false);
  const [targetRepo, setTargetRepo] = useState("");
  const [attachedComponent, setAttachedComponent] = useState<AttachedComponent | null>(null);
  
  // GitHub repos & user from PAT
  const [githubUser, setGithubUser] = useState<{ login: string; avatar_url?: string } | null>(null);
  const [userRepos, setUserRepos] = useState<GithubRepo[]>([]);
  const [loadingRepos, setLoadingRepos] = useState(false);
  const [expandedSteps, setExpandedSteps] = useState<Record<number, boolean>>({});

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: "I'm Void.Agent. In Autonomous Git Mode, I can inspect your GitHub repository, analyze its framework, styling, and icons, and create a Pull Request with your designated UI component."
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

  // Load GitHub repos when Autonomous Git Mode is toggled or opened
  const fetchGithubRepos = async () => {
    setLoadingRepos(true);
    try {
      const res = await fetch('/api/agent/github/repos');
      const data = await res.json();
      if (res.ok) {
        if (data.user) setGithubUser(data.user);
        if (data.repos && Array.isArray(data.repos)) {
          setUserRepos(data.repos);
          if (!targetRepo && data.repos.length > 0) {
            setTargetRepo(data.repos[0].full_name);
          }
        }
      }
    } catch (err) {
      console.error("Failed to load GitHub repos", err);
    } finally {
      setLoadingRepos(false);
    }
  };

  useEffect(() => {
    if (isOpen && isAutoMode && userRepos.length === 0) {
      fetchGithubRepos();
    }
  }, [isOpen, isAutoMode]);

  // Listen for custom trigger from Playground or Dashboard
  useEffect(() => {
    const handleOpenAgent = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      setIsOpen(true);
      setIsAutoMode(true);
      if (detail?.componentName) {
        setAttachedComponent({
          name: detail.componentName,
          code: detail.code || ''
        });
        setInput(`Analyze the repository and create a Pull Request adding the "${detail.componentName}" component.`);
      }
      if (userRepos.length === 0) {
        fetchGithubRepos();
      }
    };

    window.addEventListener('open-git-agent', handleOpenAgent as EventListener);
    return () => window.removeEventListener('open-git-agent', handleOpenAgent as EventListener);
  }, [userRepos.length]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const toggleStepAccordion = (idx: number) => {
    setExpandedSteps(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleSubmit = async (e?: React.FormEvent | React.KeyboardEvent, overridePrompt?: string) => {
    if (e) e.preventDefault();
    const promptToSend = (overridePrompt || input).trim();
    if (!promptToSend || isLoading) return;

    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    
    const newMessages: ChatMessage[] = [...messages, { role: "user" as const, content: promptToSend }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const endpoint = isAutoMode ? "/api/agent/github" : "/api/agent/chat";
      
      const payload: any = { messages: newMessages };
      if (isAutoMode) {
        if (targetRepo) payload.targetRepo = targetRepo;
        if (attachedComponent) {
          payload.componentName = attachedComponent.name;
          payload.componentCode = attachedComponent.code;
        }
      }

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      
      if (res.ok && data.message) {
        const assistantMsg: ChatMessage = {
          role: "assistant",
          content: data.message,
          intermediateSteps: data.intermediateSteps || [],
          prUrl: data.prUrl || null,
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } else {
        setMessages((prev) => [
          ...prev, 
          { 
            role: "assistant", 
            content: data.message || "Sorry, I encountered an error executing the workflow." 
          }
        ]);
      }
    } catch (error: any) {
      console.error("Chat error:", error);
      setMessages((prev) => [
        ...prev, 
        { role: "assistant", content: `Network error: ${error.message}` }
      ]);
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
          title="Open Void AI Agent"
        >
          <Bot size={24} className="group-hover:scale-110 transition-transform text-primary" />
          <span className="[writing-mode:vertical-lr] text-xs font-semibold uppercase tracking-widest mt-2 origin-center rotate-180">
            Agent
          </span>
        </button>
      )}

      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/40 z-[90] backdrop-blur-sm lg:hidden transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      <div 
        className={`fixed top-0 right-0 z-[100] h-screen w-[90vw] sm:w-[480px] glass-panel border-l border-border flex flex-col shadow-[-20px_0_40px_rgba(0,0,0,0.5)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex flex-col border-b border-white/5 bg-black/50 backdrop-blur-xl">
          <div className="flex items-center justify-between p-4 px-5">
            <div className="flex items-center gap-3">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary shadow-lg">
                <Sparkles size={20} className="text-white" />
                <div className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-background bg-green-500" />
              </div>
              <div>
                <h3 className="font-semibold text-base leading-tight tracking-tight flex items-center gap-2">
                  <span>Void.Agent</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/20 text-primary border border-primary/30 font-mono font-medium">
                    v2.0
                  </span>
                </h3>
                <p className="text-xs text-foreground/50">Autonomous UI Component Engineer</p>
              </div>
            </div>
            
            <button 
              onClick={() => setIsOpen(false)}
              className="p-2 rounded-lg text-foreground/50 hover:bg-white/10 hover:text-foreground transition-colors"
              title="Close Agent"
            >
              <X size={20} />
            </button>
          </div>

          {/* Toggle Autonomous Git Mode */}
          <div className="px-5 pb-3 flex justify-between items-center">
            <div className="flex items-center gap-2 text-xs font-semibold text-foreground/80">
              <GitBranch size={15} className={isAutoMode ? "text-indigo-400 animate-pulse" : "text-foreground/40"} />
              <span>Autonomous Git Mode</span>
            </div>
            <button
              onClick={() => {
                const next = !isAutoMode;
                setIsAutoMode(next);
                if (next && userRepos.length === 0) {
                  fetchGithubRepos();
                }
              }}
              className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors focus:outline-none focus:ring-1 focus:ring-primary ${
                isAutoMode ? 'bg-gradient-to-r from-primary to-secondary' : 'bg-white/10'
              }`}
            >
              <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-md transition-transform ${
                isAutoMode ? 'translate-x-5' : 'translate-x-1'
              }`} />
            </button>
          </div>

          {/* Autonomous Configuration Panel (Active when Auto Mode is on) */}
          {isAutoMode && (
            <div className="px-5 pb-4 pt-1 space-y-2.5 border-t border-white/5 bg-black/30">
              
              {/* Target Repo Selector */}
              <div>
                <div className="flex items-center justify-between text-[11px] font-medium text-foreground/60 mb-1">
                  <span className="flex items-center gap-1.5">
                    <FolderGit2 size={13} className="text-indigo-400" />
                    Target GitHub Repository:
                  </span>
                  <button 
                    onClick={fetchGithubRepos} 
                    disabled={loadingRepos}
                    className="hover:text-primary transition-colors text-[10px] flex items-center gap-1"
                    title="Refresh repositories"
                  >
                    <RefreshCw size={10} className={loadingRepos ? "animate-spin" : ""} />
                    {githubUser?.login ? `@${githubUser.login}` : "Refresh"}
                  </button>
                </div>

                <div className="relative">
                  {userRepos.length > 0 ? (
                    <select
                      value={targetRepo}
                      onChange={(e) => setTargetRepo(e.target.value)}
                      className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-foreground/90 focus:outline-none focus:ring-1 focus:ring-primary/50 font-mono transition-all"
                    >
                      {userRepos.map((r) => (
                        <option key={r.id} value={r.full_name}>
                          {r.full_name} {r.private ? '🔒' : ''}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={targetRepo}
                      onChange={(e) => setTargetRepo(e.target.value)}
                      placeholder="e.g. username/repository"
                      className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-foreground/90 focus:outline-none focus:ring-1 focus:ring-primary/50 font-mono transition-all"
                    />
                  )}
                </div>
              </div>

              {/* Attached Component Pill */}
              {attachedComponent ? (
                <div className="flex items-center justify-between bg-primary/10 border border-primary/25 rounded-lg p-2 px-3 text-xs">
                  <div className="flex items-center gap-2 truncate">
                    <Code2 size={14} className="text-primary shrink-0" />
                    <span className="text-foreground/70 text-[11px]">Attached Component:</span>
                    <span className="font-semibold text-white truncate">{attachedComponent.name}</span>
                  </div>
                  <button 
                    onClick={() => setAttachedComponent(null)}
                    className="p-1 text-foreground/40 hover:text-white rounded hover:bg-white/10"
                    title="Remove attached component"
                  >
                    <X size={13} />
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between text-[11px] text-foreground/50 bg-white/[0.02] border border-white/5 rounded-lg p-2 px-3">
                  <span>No component attached</span>
                  <span className="text-[10px] text-primary">Select from dashboard or playground</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Chat / Message Area */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5 bg-background/30 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          
          <div className="flex flex-col gap-1 items-center justify-center py-6 text-center text-foreground/50 shrink-0">
            <Bot size={36} className="mb-2 text-primary/60" />
            <p className="text-xs font-mono">Agent Engine Active</p>
          </div>

          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-3 max-w-[95%] fade-in ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex shrink-0 items-center justify-center border mt-1 shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-secondary/20 text-secondary border-secondary/30' 
                  : 'bg-primary/20 text-primary border-primary/30'
              }`}>
                {msg.role === 'user' ? <User size={15} /> : <Bot size={15} />}
              </div>

              <div className="flex flex-col gap-2 max-w-[85%]">
                <div className={`p-4 rounded-2xl text-xs sm:text-sm shadow-sm leading-relaxed whitespace-pre-wrap break-words ${
                  msg.role === 'user' 
                    ? 'bg-secondary/15 border border-secondary/25 rounded-tr-sm text-foreground/95' 
                    : 'bg-surface/90 border border-white/10 rounded-tl-sm text-foreground/85 backdrop-blur-md'
                }`}>
                  {msg.content}
                </div>

                {/* Intermediate Steps Accordion */}
                {msg.intermediateSteps && msg.intermediateSteps.length > 0 && (
                  <div className="bg-black/40 border border-white/10 rounded-xl overflow-hidden text-xs">
                    <button
                      onClick={() => toggleStepAccordion(idx)}
                      className="w-full flex items-center justify-between p-2.5 px-3 bg-white/[0.03] hover:bg-white/[0.06] text-foreground/70 transition-colors"
                    >
                      <span className="flex items-center gap-2 font-mono text-[11px]">
                        <CheckCircle2 size={13} className="text-emerald-400" />
                        <span>{msg.intermediateSteps.length} repository operations executed</span>
                      </span>
                      {expandedSteps[idx] ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>

                    {expandedSteps[idx] && (
                      <div className="p-3 pt-1 space-y-2 border-t border-white/5 divide-y divide-white/5 font-mono text-[11px]">
                        {msg.intermediateSteps.map((step, sIdx) => (
                          <div key={sIdx} className="pt-2 first:pt-0">
                            <div className="text-primary font-semibold flex items-center gap-1.5">
                              <span>•</span>
                              <span>{step.summary}</span>
                            </div>
                            {step.resultPreview && (
                              <div className="text-foreground/50 text-[10px] pl-3 truncate mt-0.5">
                                Result: {step.resultPreview}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Direct GitHub PR Action Button */}
                {msg.prUrl && (
                  <a
                    href={msg.prUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500/20 to-indigo-500/20 border border-emerald-500/40 hover:border-emerald-500/60 text-white transition-all shadow-[0_0_20px_rgba(16,185,129,0.15)] group"
                  >
                    <div className="flex items-center gap-2.5">
                      <GitPullRequest size={16} className="text-emerald-400 group-hover:scale-110 transition-transform" />
                      <span className="text-xs font-semibold">View Pull Request on GitHub</span>
                    </div>
                    <ExternalLink size={14} className="text-foreground/60 group-hover:text-white transition-colors" />
                  </a>
                )}
              </div>
            </div>
          ))}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex gap-3 max-w-[90%] fade-in">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex shrink-0 items-center justify-center text-primary border border-primary/30 mt-1">
                <Bot size={15} />
              </div>
              <div className="bg-surface/90 border border-white/10 p-3.5 px-4 rounded-2xl rounded-tl-sm text-xs sm:text-sm text-foreground/80 flex items-center gap-2.5 backdrop-blur-md">
                <Loader2 size={16} className="animate-spin text-primary shrink-0" />
                <span className="font-mono text-xs">
                  {isAutoMode 
                    ? `Agent studying ${targetRepo || 'repo'} & applying tools...` 
                    : 'Synthesizing response...'}
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Action Suggestion Chips in Auto Mode */}
        {isAutoMode && (
          <div className="px-4 py-2 border-t border-white/5 bg-black/40 flex items-center gap-2 overflow-x-auto [&::-webkit-scrollbar]:hidden">
            <button
              onClick={() => {
                const prompt = attachedComponent 
                  ? `Study the repo ${targetRepo} and add the "${attachedComponent.name}" component via a Pull Request.` 
                  : `Study the repo ${targetRepo} and inspect what UI components it currently has.`;
                handleSubmit(undefined, prompt);
              }}
              disabled={isLoading}
              className="text-[11px] whitespace-nowrap px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-foreground/80 transition-all hover:text-white"
            >
              {attachedComponent ? `🚀 Push "${attachedComponent.name}"` : '🔍 Inspect repo structure'}
            </button>
            <button
              onClick={() => {
                handleSubmit(undefined, `Read package.json in ${targetRepo} and report the framework, styling system, and icon libraries.`);
              }}
              disabled={isLoading}
              className="text-[11px] whitespace-nowrap px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-foreground/80 transition-all hover:text-white"
            >
              📦 Inspect tech stack
            </button>
          </div>
        )}

        {/* Input Area */}
        <div className="p-4 border-t border-white/5 bg-black/70 backdrop-blur-xl">
          <form onSubmit={handleSubmit} className="relative flex items-end group">
            <textarea 
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = `${Math.min(e.target.scrollHeight, 180)}px`;
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              placeholder={
                isAutoMode 
                  ? targetRepo 
                    ? `Instruct agent to push to ${targetRepo}...` 
                    : "Specify repo (owner/repo) and instructions..." 
                  : "Ask anything about UI development..."
              }
              disabled={isLoading}
              className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-4 pr-12 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 disabled:opacity-60 transition-all text-foreground shadow-inner resize-none overflow-y-auto"
              style={{ minHeight: '44px', maxHeight: '180px' }}
            />
            <button 
              type="submit"
              disabled={!input.trim() || isLoading}
              className="absolute right-2 bottom-[6px] p-2 rounded-lg bg-primary/20 text-primary hover:bg-primary hover:text-white transition-all disabled:opacity-40 disabled:hover:bg-primary/20 disabled:hover:text-primary flex items-center justify-center cursor-pointer"
            >
              <Send size={15} />
            </button>
          </form>
          <div className="text-[10px] text-center text-foreground/40 mt-2.5 font-mono">
            {isAutoMode ? 'Autonomous Agent: Octokit + LangChain + Groq' : 'Groq LLM Powered'}
          </div>
        </div>
      </div>
    </>
  );
}
