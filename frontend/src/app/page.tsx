"use client";

import Link from "next/link";
import { GlassAuthForm } from "@/components/ui/GlassAuthForm";
import { useSession, signOut } from "next-auth/react";

export default function Home() {
  const { data: session, status } = useSession();
  const isLoading = status === "loading";

  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
      {/* Decorative background orbs */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-[500px] h-[500px] bg-secondary/10 rounded-full blur-[120px] pointer-events-none" />

      <header className="flex items-center justify-between p-6 px-12 border-b border-border relative z-10 glass-panel">
        <div className="text-2xl font-black tracking-tighter gradient-text uppercase italic">VOID.CORE</div>
        <nav className="flex items-center gap-6 font-medium">
          {!isLoading && (
            <>
              {session ? (
                <>
                  <Link href="/dashboard" className="text-sm hover:text-primary transition-all hover:scale-105 active:scale-95">
                    Dashboard
                  </Link>
                  <button 
                    onClick={() => signOut()}
                    className="text-sm bg-primary/10 border border-primary/20 text-primary px-5 py-2 rounded-lg hover:bg-primary hover:text-white transition-all shadow-[0_0_15px_rgba(79,70,229,0.1)]"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="text-sm hover:text-primary transition-all hover:scale-105 active:scale-95">
                    Login
                  </Link>
                  <Link href="/signup" className="text-sm bg-primary text-white px-5 py-2 rounded-lg shadow-[0_10px_20px_rgba(79,70,229,0.3)] hover:shadow-[0_15px_25px_rgba(79,70,229,0.4)] hover:-translate-y-0.5 transition-all active:translate-y-0">
                    Signup
                  </Link>
                </>
              )}
            </>
          )}
        </nav>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-8 relative z-10 text-center max-w-5xl mx-auto">
        <div className="mb-8 inline-flex items-center gap-3 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/5 text-primary text-[11px] font-bold uppercase tracking-[0.2em] animate-in fade-in slide-in-from-top-4 duration-1000">
          <span className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]" />
          The future of AI-driven UI is here.
        </div>
        
        <h1 className="text-6xl md:text-8xl font-black tracking-tight mb-8 leading-[0.9] animate-in fade-in slide-in-from-bottom-8 duration-700">
          Next-Gen UI <br/> 
          <span className="gradient-text italic">On-Demand.</span>
        </h1>
        
        <p className="text-xl text-foreground/60 mb-14 max-w-2xl px-4 leading-relaxed font-light">
          Seamlessly integrate premium, dark-mode glassmorphic React components directly into your local projects via CLI or our specialized web IDE.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-6 animate-in fade-in zoom-in-95 duration-1000 delay-300">
          <Link 
            href="/dashboard" 
            className="group relative bg-gradient-to-br from-primary to-secondary text-white px-10 py-4 rounded-2xl font-bold shadow-[0_20px_40px_rgba(79,70,229,0.3)] hover:shadow-[0_25px_50px_rgba(79,70,229,0.5)] transition-all hover:-translate-y-1.5 active:-translate-y-0.5"
          >
            <span className="relative z-10 flex items-center gap-2">
              Enter Dashboard
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </span>
          </Link>
          <Link 
            href="https://github.com"
            target="_blank" 
            className="bg-surface/50 backdrop-blur-xl border border-white/5 text-foreground/80 px-10 py-4 rounded-2xl font-bold hover:bg-surface-hover hover:text-foreground transition-all border border-border/50"
          >
            View Documentation
          </Link>
        </div>
      </main>
    </div>
  );
}
