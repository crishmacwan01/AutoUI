"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { LayoutDashboard, Settings, ChevronDown, ChevronRight, Sun, Moon, Box } from "lucide-react";
import { COMPONENTS_META } from "@/lib/componentsMeta";

import { useSession, signOut } from "next-auth/react";

interface SaaSSidebarProps {
  isPreview?: boolean;
}

export const SaaSSidebar: React.FC<SaaSSidebarProps> = ({ isPreview }) => {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const { data: session } = useSession();
  const [mounted, setMounted] = useState(false);
  const [isDashboardOpen, setIsDashboardOpen] = useState(true);

  // Prevent hydration errors with next-themes
  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <aside className={`w-64 border-r border-border glass-panel flex flex-col ${isPreview ? 'h-full rounded-xl w-full' : 'h-screen fixed left-0 top-0'} bg-background/50`}>
      <div className="p-6">
        <Link href="/">
          <h1 className="text-xl font-black uppercase italic tracking-tighter gradient-text hover:opacity-80 transition-opacity cursor-pointer">VOID.CORE</h1>
        </Link>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto custom-scrollbar">
        
        {/* Dashboard Accordion Dropdown */}
        <div>
          <div 
            onClick={() => setIsDashboardOpen(!isDashboardOpen)}
            className={`flex items-center justify-between px-4 py-2.5 rounded-md cursor-pointer transition-all ${
              pathname === '/dashboard' || pathname?.startsWith('/dashboard')
                ? "bg-primary/10 text-primary border border-primary/20"
                : "text-foreground/70 hover:bg-surface-hover hover:text-foreground"
            }`}
          >
            <div className="flex items-center gap-3">
              <LayoutDashboard size={18} />
              <span className="text-sm font-medium">Dashboard</span>
            </div>
            {isDashboardOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </div>

          {/* Collapsible Children */}
          {isDashboardOpen && (
            <div className="mt-1 ml-4 pl-4 border-l border-border space-y-1">
              <Link 
              href="/dashboard"
              className="flex items-center gap-3 px-4 py-2 rounded-md text-xs font-medium text-foreground/60 hover:text-foreground hover:bg-surface-hover transition-colors"
            >
              <LayoutDashboard size={14} />
              Grid Overview
            </Link>
              {COMPONENTS_META.map((tpl) => (
                <Link
                  key={tpl.id}
                  href={`/dashboard?component=${tpl.id}`}
                  className="flex items-center gap-3 px-4 py-2 rounded-md text-xs font-medium text-foreground/60 hover:text-foreground hover:bg-surface-hover transition-colors truncate"
                >
                  <Box size={14} className="shrink-0" />
                  <span className="truncate w-full">{tpl.name}</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Standard Links */}
        <Link
          href="/settings"
          className="flex items-center gap-3 px-4 py-2.5 rounded-md transition-all text-foreground/70 hover:bg-surface-hover hover:text-foreground"
        >
          <Settings size={18} />
          <span className="text-sm font-medium">System Config</span>
        </Link>
      </nav>

      {/* Footer / Config */}
      <div className="p-4 mt-auto space-y-4">
        
        {/* User Session Info */}
        {mounted && session && (
          <div className="bg-surface border border-border rounded-xl p-3 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-[10px] font-bold text-white overflow-hidden">
              {session.user?.image ? (
                <img src={session.user.image} alt={session.user.name || ""} className="w-full h-full object-cover" />
              ) : (
                session.user?.name?.charAt(0).toUpperCase() || "U"
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold truncate">{session.user?.name}</p>
              <button 
                onClick={() => signOut()}
                className="text-[10px] text-primary hover:underline"
              >
                Sign out
              </button>
            </div>
          </div>
        )}

        {/* Deep Theme Toggle implementation */}
        {mounted && (
          <div className="flex items-center justify-between mb-4 px-2">
            <span className="text-xs font-medium text-foreground/60">Global Theme</span>
            <div className="flex items-center bg-surface border border-border rounded-full p-1">
              <button 
                onClick={() => setTheme('light')}
                className={`p-1.5 rounded-full transition-colors ${theme === 'light' ? 'bg-primary text-white shadow' : 'text-foreground/50 hover:text-foreground'}`}
              >
                <Sun size={14} />
              </button>
              <button 
                onClick={() => setTheme('dark')}
                className={`p-1.5 rounded-full transition-colors ${theme === 'dark' ? 'bg-primary text-white shadow' : 'text-foreground/50 hover:text-foreground'}`}
              >
                <Moon size={14} />
              </button>
            </div>
          </div>
        )}

        <div className="bg-foreground/5 rounded-lg p-4 border border-border">
          <p className="text-xs text-foreground/50 uppercase tracking-wider mb-2">CLI Status</p>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e] animate-pulse" />
            <span className="text-sm font-medium">Agent Connected</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
