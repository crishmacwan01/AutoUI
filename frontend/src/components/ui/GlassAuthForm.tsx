"use client";

import React, { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { FcGoogle } from "react-icons/fc";
import { FaGithub } from "react-icons/fa";
import { motion } from "framer-motion";

interface GlassAuthFormProps {
  mode?: "login" | "signup";
  isPreview?: boolean;
}

export const GlassAuthForm: React.FC<GlassAuthFormProps> = ({ mode = "login", isPreview }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const isLogin = mode === "login";
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (isLogin) {
        const res = await signIn("credentials", {
          email,
          password,
          redirect: false,
        });

        if (res?.error) {
          setError(res.error);
        } else {
          router.push("/dashboard");
        }
      } else {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });

        const data = await res.json();
        if (res.ok) {
          router.push("/login");
        } else {
          setError(data.message || "Something went wrong");
        }
      }
    } catch (err) {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => signIn("google", { callbackUrl: "/dashboard" });
  const handleGithubLogin = () => signIn("github", { callbackUrl: "/dashboard" });

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.5, staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
  };

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="glass-panel w-full max-w-md p-10 rounded-[2rem] flex flex-col gap-6 relative overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.5)] border border-white/10 dark:border-white/5"
    >
      {/* Decorative gradient orbs with animation */}
      <motion.div 
        animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        className="absolute -top-32 -right-32 w-64 h-64 bg-primary/20 rounded-full blur-3xl pointer-events-none" 
      />
      <motion.div 
        animate={{ scale: [1, 1.5, 1], rotate: [0, -90, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
        className="absolute -bottom-32 -left-32 w-64 h-64 bg-secondary/20 rounded-full blur-3xl pointer-events-none" 
      />
      
      <div className="relative z-10 flex flex-col gap-2">
        <motion.h2 variants={itemVariants} className="text-4xl font-extrabold tracking-tight gradient-text mb-1">
          {isLogin ? "Welcome Back." : "Join VOID.CORE."}
        </motion.h2>
        <motion.p variants={itemVariants} className="text-foreground/60 text-sm font-medium mb-4">
          {isLogin
            ? "Enter your credentials to access the neural network."
            : "Register your identity to integrate into the platform."}
        </motion.p>

        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-red-500/10 border border-red-500/30 text-red-500 text-sm font-medium px-4 py-3 rounded-xl mb-4 flex items-center gap-2"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {!isLogin && (
            <motion.div variants={itemVariants} className="flex flex-col gap-2">
              <label className="text-[11px] font-bold text-foreground/80 uppercase tracking-widest pl-1">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-black/20 dark:bg-black/40 border border-white/10 dark:border-white/5 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-foreground/30 font-medium"
                placeholder="John Doe"
                required
              />
            </motion.div>
          )}
          
          <motion.div variants={itemVariants} className="flex flex-col gap-2">
            <label className="text-[11px] font-bold text-foreground/80 uppercase tracking-widest pl-1">
              Secure Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-black/20 dark:bg-black/40 border border-white/10 dark:border-white/5 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-foreground/30 font-medium"
              placeholder="operator@system.ai"
              required
            />
          </motion.div>

          <motion.div variants={itemVariants} className="flex flex-col gap-2">
            <label className="text-[11px] font-bold text-foreground/80 uppercase tracking-widest pl-1">
              Access Token (Password)
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-black/20 dark:bg-black/40 border border-white/10 dark:border-white/5 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-foreground/30 font-medium"
              placeholder="••••••••"
              required
            />
          </motion.div>

          <motion.button
            variants={itemVariants}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full mt-2 relative group overflow-hidden bg-gradient-to-br from-primary to-secondary text-white font-bold py-3.5 rounded-xl transition-all shadow-[0_0_20px_rgba(79,70,229,0.3)] disabled:opacity-70"
          >
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
            <span className="relative z-10 flex items-center justify-center gap-2">
              {loading && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              {loading ? "Processing..." : (isLogin ? "Authenticate" : "Establish Link")}
            </span>
          </motion.button>
        </form>

        <motion.div variants={itemVariants} className="mt-8 flex flex-col gap-4">
          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 flex items-center w-full">
              <div className="w-full border-t border-border/50"></div>
            </div>
            <span className="relative bg-surface px-4 text-[10px] font-bold uppercase tracking-widest text-foreground/50 rounded-full">
              Or connect via
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-2">
            <motion.button
              whileHover={{ scale: 1.03, backgroundColor: "var(--surface-hover)" }}
              whileTap={{ scale: 0.95 }}
              onClick={handleGoogleLogin}
              type="button"
              className="bg-surface/50 border border-white/10 dark:border-white/5 text-foreground font-medium py-3 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm hover:shadow-md"
            >
              <FcGoogle className="text-xl" />
              <span className="text-sm">Google</span>
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.03, backgroundColor: "var(--surface-hover)" }}
              whileTap={{ scale: 0.95 }}
              onClick={handleGithubLogin}
              type="button"
              className="bg-surface/50 border border-white/10 dark:border-white/5 text-foreground font-medium py-3 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm hover:shadow-md"
            >
              <FaGithub className="text-xl" />
              <span className="text-sm">GitHub</span>
            </motion.button>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="mt-8 text-center text-sm font-medium text-foreground/50">
          {isLogin ? "Don't have clearance? " : "Already established? "}
          <Link
            href={isLogin ? "/signup" : "/login"}
            className="text-primary hover:text-primary/80 transition-colors"
          >
            {isLogin ? "Join the network" : "Return to Node"}
          </Link>
        </motion.div>
      </div>
    </motion.div>
  );
};
