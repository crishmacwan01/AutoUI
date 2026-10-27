"use client";

import React, { useState } from 'react';
import { LiveProvider, LiveError, LivePreview } from 'react-live';
import AIPromptForm from './ui/AIPromptForm';
import WebIDE from './ui/WebIDE';
import { 
  X, 
  Sparkles, 
  Download, 
  Copy, 
  Check, 
  ChevronDown, 
  GitPullRequest, 
  Save, 
  Code2, 
  Trash2
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import * as ReactIcons from 'react-icons/fc';
import * as BsIcons from 'react-icons/bs';
import * as FaIcons from 'react-icons/fa';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import Link from 'next/link';
import { saveComponentAsTSX } from '../app/actions/registry';

// Strips TypeScript / ES modules boilerplate and prepares executable JSX
function prepareCodeForLive(rawCode: string, defaultName: string = 'GeneratedUI') {
  if (!rawCode || !rawCode.trim()) return '';

  const cleaned = rawCode
    .replace(/import\s+[\s\S]*?from\s+['"].*?['"];?/g, '') // remove all imports
    .replace(/export\s+default\s+function/g, 'function')
    .replace(/export\s+default\s+[a-zA-Z0-9_$]+;?/g, '')
    .replace(/export\s+const\s+/g, 'const ')
    .replace(/export\s+function\s+/g, 'function ')
    .replace(/export\s+interface\s+[\s\S]*?\{[\s\S]*?\}/g, '')
    .replace(/interface\s+[\s\S]*?\{[\s\S]*?\}/g, '')
    .replace(/export\s+type\s+[^;]+;/g, '')
    .replace(/type\s+[^;]+;/g, '')
    .replace(/"use client";?/g, '')
    .replace(/<style\s+jsx[^>]*>/gi, '<style>')
    .trim();

  // If pure inline JSX (starts with '<' and contains no function or arrow component)
  if (cleaned.startsWith('<') && !cleaned.includes('function') && !cleaned.includes('=>')) {
    return `render(${cleaned});`;
  }

  // Detect component name from code
  const funcMatch = cleaned.match(/function\s+([A-Za-z0-9_]+)/);
  const constMatch = cleaned.match(/const\s+([A-Za-z0-9_]+)\s*[:=]/);
  const detectedName = funcMatch?.[1] || constMatch?.[1] || defaultName;

  // Render component, providing default demo children so container components (scrollbars, cards, modals)
  // are never rendered as empty 0-height shells!
  return `
    ${cleaned}
    render(
      <div className="w-full h-full min-h-[220px] flex items-center justify-center p-4">
        <${detectedName} isPreview={true} className="max-h-[320px] w-full max-w-md">
          <div className="p-6 space-y-4 text-center max-w-sm mx-auto">
            <div className="w-10 h-10 rounded-full bg-primary/20 text-primary mx-auto flex items-center justify-center font-bold text-sm">✦</div>
            <h4 className="font-semibold text-white text-sm">Interactive Content Area</h4>
            <p className="text-xs text-foreground/60 leading-relaxed">This container is rendered with demo content to showcase custom scrollbars and layout behavior.</p>
            <div className="pt-4 border-t border-white/10 space-y-2 text-left">
              <div className="p-3 rounded-lg bg-white/5 border border-white/5 text-xs text-foreground/70">Scroll Item 1 — Smooth Styling</div>
              <div className="p-3 rounded-lg bg-white/5 border border-white/5 text-xs text-foreground/70">Scroll Item 2 — Custom Dimensions</div>
              <div className="p-3 rounded-lg bg-white/5 border border-white/5 text-xs text-foreground/70">Scroll Item 3 — Hover Thumb Animations</div>
              <div className="p-3 rounded-lg bg-white/5 border border-white/5 text-xs text-foreground/70">Scroll Item 4 — End of Container</div>
            </div>
          </div>
        </${detectedName}>
      </div>
    );
  `;
}

export default function PlaygroundModal({ onClose }: { onClose: () => void }) {
  const [code, setCode] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [componentName, setComponentName] = useState('');
  const [copied, setCopied] = useState(false);
  const [savingLocally, setSavingLocally] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const scope = { 
    React, 
    useState: React.useState, 
    useEffect: React.useEffect,
    useCallback: React.useCallback,
    useMemo: React.useMemo,
    useRef: React.useRef, 
    motion, 
    AnimatePresence,
    MotionConfig,
    ...LucideIcons, 
    ...ReactIcons,
    ...BsIcons,
    ...FaIcons,
    Link
  };

  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleGenerate = async (prompt: string): Promise<{ success: boolean; message: string }> => {
    setIsGenerating(true);
    
    // Guess a component name based on prompt
    const guessedName = prompt
      .replace(/[^a-zA-Z0-9\s]/g, '')
      .split(/\s+/)
      .filter(Boolean)
      .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join('')
      .slice(0, 30) || 'GeneratedUI';
    
    const validComponentName = guessedName.match(/^[a-zA-Z]/) ? guessedName : 'GeneratedUI';
    setComponentName(validComponentName);

    try {
      const response = await fetch('/api/agent/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          prompt, 
          componentName: validComponentName,
          currentCode: code // Supports conversational modifications!
        }),
      });
      
      const data = await response.json();
      const generatedCode = data.component?.code || data.code;

      if (generatedCode) {
        setCode(generatedCode);
        setHasGenerated(true);
        if (data.component?.name) {
          setComponentName(data.component.name);
        }
        triggerToast('Component generated successfully!', 'success');
        return {
          success: true,
          message: data.summary || `I've created the ${validComponentName} component. You can see it in the preview and edit the TSX code in Monaco!`
        };
      } else {
        triggerToast(data.message || 'Failed to generate component.', 'error');
        return {
          success: false,
          message: data.message || 'Failed to generate component.'
        };
      }
    } catch (error: any) {
      console.error('Failed to generate code:', error);
      triggerToast('Failed to generate component.', 'error');
      return {
        success: false,
        message: error.message || 'A network error occurred during generation.'
      };
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      triggerToast('Copied code to clipboard!', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      triggerToast('Failed to copy code.', 'error');
    }
  };

  const handleDownload = () => {
    if (!code) return;
    try {
      const blob = new Blob([code], { type: 'text/typescript-react;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      let fileName = (componentName || 'GeneratedUI').trim();
      if (!fileName.endsWith('.tsx') && !fileName.endsWith('.ts')) {
        fileName += '.tsx';
      }
      
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      triggerToast(`Downloaded ${fileName}!`, 'success');
    } catch (err) {
      triggerToast('Failed to download file.', 'error');
    }
  };

  const handleSaveToWorkspace = async () => {
    if (!code) return;
    setSavingLocally(true);
    try {
      let fileName = (componentName || 'GeneratedUI').trim();
      if (!fileName.endsWith('.tsx') && !fileName.endsWith('.ts')) {
        fileName += '.tsx';
      }
      const res = await saveComponentAsTSX(fileName, code);
      if (res.success) {
        triggerToast(res.message, 'success');
      } else {
        triggerToast(res.message, 'error');
      }
    } catch (err: any) {
      triggerToast(`Failed to save: ${err.message}`, 'error');
    } finally {
      setSavingLocally(false);
    }
  };

  const handleGithubExport = () => {
    if (!code) return;
    setShowExportMenu(false);
    const event = new CustomEvent('open-git-agent', {
      detail: {
        componentName: componentName || 'GeneratedUI',
        code
      }
    });
    window.dispatchEvent(event);
    triggerToast('Opened autonomous git agent sidebar!', 'success');
  };

  const handleClearCode = () => {
    setCode('');
    setHasGenerated(false);
    setComponentName('');
  };

  const runnableCode = prepareCodeForLive(code, componentName || 'GeneratedUI');

  return (
    <div className="relative glass-panel rounded-2xl overflow-hidden border border-border shadow-2xl shadow-black w-full max-w-[98vw] lg:max-w-[95vw] xl:max-w-[1400px] mx-auto flex flex-col pointer-events-auto h-[90vh] animate-in zoom-in-95 duration-200">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border bg-black/80 p-3 px-6 backdrop-blur-md">
        <h3 className="text-sm font-semibold tracking-wide text-foreground/80 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          AI Frontend Development Hub
        </h3>
        <button 
          onClick={onClose}
          className="p-2 rounded-lg hover:bg-white/10 text-foreground/50 hover:text-foreground transition-colors focus:outline-none"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-border flex-grow overflow-hidden bg-background">
        
        {/* Panel 1: Conversational AI UI Chat */}
        <div className="lg:col-span-3 h-full overflow-hidden">
          <AIPromptForm onGenerate={handleGenerate} isLoading={isGenerating} />
        </div>

        {/* Panel 2: Monaco Web IDE */}
        <div className="lg:col-span-5 h-full overflow-hidden relative">
          <WebIDE 
            code={code} 
            onChange={(val) => setCode(val || '')} 
            headerActions={
              <div className="flex items-center gap-2">
                {code.trim() && (
                  <button
                    onClick={handleClearCode}
                    title="Clear editor"
                    className="p-1.5 rounded-md hover:bg-white/10 text-foreground/40 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
                {code.trim() && (
                  <div className="relative inline-block text-left z-30">
                    <button
                      onClick={() => setShowExportMenu(!showExportMenu)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-400 border border-indigo-500/30 text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer shadow-lg hover:shadow-indigo-500/10 active:scale-95"
                    >
                      <span>Export</span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${showExportMenu ? 'rotate-180' : ''}`} />
                    </button>
                    
                    {showExportMenu && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setShowExportMenu(false)} />
                        <div className="absolute right-0 mt-2 w-72 origin-top-right rounded-xl border border-white/10 bg-[#0d0d12]/95 backdrop-blur-xl shadow-2xl ring-1 ring-black ring-opacity-5 focus:outline-none z-50 p-4 animate-in fade-in slide-in-from-top-2 duration-200">
                          <div className="space-y-3.5">
                            <div>
                              <label className="block text-[10px] font-bold text-foreground/50 uppercase tracking-wider mb-1.5">
                                Component File Name
                              </label>
                              <input
                                type="text"
                                value={componentName}
                                onChange={(e) => setComponentName(e.target.value.replace(/[^a-zA-Z0-9.-]/g, ''))}
                                placeholder="ComponentName.tsx"
                                className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all font-mono"
                              />
                            </div>

                            <div className="border-t border-white/5 pt-2 flex flex-col gap-1">
                              <button
                                onClick={() => {
                                  handleCopy();
                                  setShowExportMenu(false);
                                }}
                                className="flex items-center gap-2.5 w-full px-3 py-2 text-left text-xs text-foreground/80 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                              >
                                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-foreground/50" />}
                                <span>Copy TSX Code</span>
                              </button>

                              <button
                                onClick={() => {
                                  handleDownload();
                                  setShowExportMenu(false);
                                }}
                                className="flex items-center gap-2.5 w-full px-3 py-2 text-left text-xs text-foreground/80 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                              >
                                <Download className="w-4 h-4 text-foreground/50" />
                                <span>Download TSX File</span>
                              </button>

                              <button
                                onClick={handleSaveToWorkspace}
                                disabled={savingLocally}
                                className="flex items-center gap-2.5 w-full px-3 py-2 text-left text-xs text-foreground/80 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {savingLocally ? (
                                  <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                                ) : (
                                  <Save className="w-4 h-4 text-foreground/50" />
                                )}
                                <span>Save to Local Workspace</span>
                              </button>

                              <button
                                onClick={handleGithubExport}
                                className="flex items-center gap-2.5 w-full px-3 py-2 text-left text-xs text-foreground/80 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                              >
                                <GitPullRequest className="w-4 h-4 text-foreground/50" />
                                <span>Commit & PR via Git Agent</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            }
          />
        </div>

        {/* Panel 3: Live Render Output */}
        <div className="lg:col-span-4 h-full overflow-hidden relative flex flex-col bg-grid-white/[0.02]">
          <div className="bg-black/40 border-b border-white/5 px-6 py-3 text-xs font-mono text-green-400 z-10 w-full backdrop-blur-sm shrink-0 flex justify-between items-center">
            <span>Live Preview Output</span>
            <span className="text-foreground/40 text-[10px]">
              {isGenerating ? 'Synthesizing UI...' : code.trim() ? 'Live Render' : 'Awaiting Generation'}
            </span>
          </div>
          
          <div className="flex-grow overflow-y-auto p-6 flex flex-col relative bg-black/10">
            <div className="absolute inset-0 bg-gradient-to-br from-transparent to-black/20 pointer-events-none z-0" />
            
            {/* Case 1: Currently Generating */}
            {isGenerating && (
              <div className="relative z-10 flex-grow flex flex-col items-center justify-center p-8 text-center select-none">
                <div className="relative mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-primary/20 border border-primary/40 flex items-center justify-center text-primary shadow-[0_0_30px_rgba(79,70,229,0.3)] animate-pulse">
                    <Sparkles className="w-8 h-8 animate-spin" style={{ animationDuration: '3s' }} />
                  </div>
                  <div className="absolute inset-0 bg-primary/30 rounded-2xl blur-xl -z-10 animate-pulse" />
                </div>
                <h4 className="text-lg font-bold text-white mb-2">Generating Component...</h4>
                <p className="text-xs text-foreground/50 max-w-xs leading-relaxed">
                  Llama 3.3 / GPT-OSS is analyzing design tokens and writing the React & Tailwind code for your request.
                </p>
              </div>
            )}

            {/* Case 2: Empty Canvas */}
            {!isGenerating && !code.trim() && (
              <div className="relative z-10 flex-grow flex flex-col items-center justify-center p-8 text-center select-none">
                <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-foreground/40 mb-4 shadow-inner">
                  <Code2 className="w-8 h-8 text-indigo-400/80" />
                </div>
                <h4 className="text-base font-bold text-white mb-1.5">Canvas is Empty</h4>
                <p className="text-xs text-foreground/50 max-w-xs leading-relaxed">
                  Describe what you want to build in the chat on the left to generate your custom UI component from scratch.
                </p>
              </div>
            )}

            {/* Case 3: Code Present -> Render Live */}
            {!isGenerating && code.trim() && (
              <div className="relative z-10 flex-grow flex items-center justify-center break-words w-full h-full">
                <LiveProvider code={runnableCode} scope={scope} noInline={true}>
                  <div className="w-full h-full flex items-center justify-center">
                    <LivePreview className="w-full h-full flex items-center justify-center" />
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 z-20">
                    <LiveError className="bg-red-950/95 backdrop-blur-md text-red-200 border-t border-red-500/30 p-3 text-xs font-mono max-h-40 overflow-y-auto rounded-b-xl" />
                  </div>
                </LiveProvider>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Glassmorphic Toast Notifications */}
      {toast && (
        <div className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-[110] px-4 py-3 rounded-xl border text-sm font-semibold shadow-2xl flex items-center gap-2.5 animate-in slide-in-from-bottom-5 fade-in duration-300 ${
          toast.type === 'success' 
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 backdrop-blur-md shadow-emerald-500/5'
            : 'bg-rose-500/10 border-rose-500/20 text-rose-400 backdrop-blur-md shadow-rose-500/5'
        }`}>
          {toast.type === 'success' ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-400"><polyline points="20 6 9 17 4 12"></polyline></svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-rose-400"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
          )}
          {toast.message}
        </div>
      )}
    </div>
  );
}
