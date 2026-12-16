"use client";

import React, { useState, useEffect } from "react";
import DynamicPreview from "@/components/DynamicPreview";
import { getComponentCode } from "@/app/actions/registry";
import ComponentTabs from "@/components/ComponentTabs";
import PlaygroundModal from "@/components/PlaygroundModal";
import { GitBranch, Plus, Search, Sparkles, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function DashboardPage() {
  const [selectedComponent, setSelectedComponent] = useState<any>(null);
  const [codeString, setCodeString] = useState<string>("");
  const [isPlaygroundOpen, setIsPlaygroundOpen] = useState<boolean>(false);
  const [componentsData, setComponentsData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [componentToDelete, setComponentToDelete] = useState<any>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  useEffect(() => {
    async function fetchComponents() {
      try {
        const res = await fetch('/api/components');
        const data = await res.json();
        if (data.components) {
          setComponentsData(data.components);
        }
      } catch (err) {
        console.error("Failed to fetch components", err);
      } finally {
        setLoading(false);
      }
    }
    fetchComponents();
  }, []);

  const handleSelect = async (tpl: any) => {
    setSelectedComponent(tpl);
    if (tpl.filename) {
      const code = await getComponentCode(tpl.filename);
      if (code && !code.startsWith("// Error:")) {
        setCodeString(code);
        return;
      }
    }
    setCodeString(tpl.code || "");
  };

  const handleClose = () => {
    setSelectedComponent(null);
    setCodeString("");
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative min-h-screen overflow-hidden">
      {/* Background Decorative Orbs */}
      <motion.div 
        animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
        className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-[100px] pointer-events-none -z-10" 
      />
      <motion.div 
        animate={{ scale: [1, 1.5, 1], rotate: [0, -90, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute bottom-0 left-0 w-96 h-96 bg-secondary/10 rounded-full blur-[100px] pointer-events-none -z-10" 
      />

      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-center w-full gap-6 relative z-10"
      >
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <Sparkles className="text-primary w-8 h-8" />
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-white via-white to-white/50">
              Neural Hub
            </h1>
          </div>
          <p className="text-foreground/60 text-lg max-w-xl">
            Access and sync AI-generated components directly into your local workspace.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="relative flex-grow md:flex-grow-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/40" />
            <input 
              type="text" 
              placeholder="Search components..." 
              className="w-full md:w-64 bg-black/20 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-foreground/40"
            />
          </div>
          
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsPlaygroundOpen(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-primary to-secondary text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-[0_0_20px_rgba(79,70,229,0.3)] whitespace-nowrap"
          >
            <Plus size={18} />
            <span>Generate UI</span>
          </motion.button>
          
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              const event = new CustomEvent('open-git-agent', { detail: {} });
              window.dispatchEvent(event);
            }}
            className="flex items-center gap-2 bg-surface/50 border border-white/10 px-5 py-2.5 rounded-xl text-sm font-bold transition-all hover:bg-white/5 hover:border-white/20 whitespace-nowrap cursor-pointer"
          >
            <GitBranch size={18} className="text-indigo-400" />
            <span>Sync Git</span>
          </motion.button>
        </div>
      </motion.header>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 relative z-10"
      >
        {loading ? (
          <div className="col-span-full flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : componentsData.map((tpl) => (
          <motion.div 
            variants={itemVariants}
            key={tpl.id} 
            onClick={() => handleSelect(tpl)}
            className="group relative rounded-3xl overflow-hidden bg-black/20 dark:bg-black/40 border border-white/5 hover:border-primary/30 transition-all duration-500 cursor-pointer flex flex-col h-full shadow-lg"
          >
            {/* Glowing hover effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-secondary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
            
            {/* Preview Container */}
            <div className="relative h-64 w-full bg-[#0a0a0a] border-b border-white/5 flex items-center justify-center p-4 overflow-hidden">
              {/* Grid Background */}
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] to-transparent" />
              
              <div className="relative z-10 w-full h-full flex items-center justify-center pointer-events-none transform scale-[0.6] origin-center transition-transform duration-500 group-hover:scale-[0.65]">
                <DynamicPreview code={tpl.code} componentName={tpl.filename?.replace('.tsx', '') || tpl.name.replace(/\s+/g, '')} />
              </div>

              {/* Delete Component Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setComponentToDelete(tpl);
                }}
                className="absolute top-4 right-4 z-20 p-2.5 rounded-xl bg-black/60 border border-white/10 hover:bg-rose-500/20 hover:border-rose-500/30 text-white/60 hover:text-rose-400 transition-all duration-300 backdrop-blur-md opacity-0 group-hover:opacity-100 focus:opacity-100 shadow-lg"
                title="Delete Component"
              >
                <Trash2 className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Card Meta */}
            <div className="p-6 flex flex-col flex-grow relative z-10">
              <div className="flex justify-between items-start mb-3">
                <div className="text-[10px] font-bold tracking-widest uppercase text-primary bg-primary/10 px-3 py-1.5 rounded-full inline-block border border-primary/20">
                  {tpl.category}
                </div>
              </div>
              <h3 className="text-xl font-bold mb-2 text-white group-hover:text-primary transition-colors">{tpl.name}</h3>
              <p className="text-sm text-foreground/50 mb-6 flex-grow leading-relaxed">{tpl.desc}</p>
              
              <div className="mt-auto overflow-hidden">
                <div className="transform translate-y-8 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                  <div className="w-full bg-white/5 border border-white/10 hover:bg-white/10 text-white py-3 rounded-xl font-medium text-sm text-center transition-colors">
                    Inspect Architecture
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Modals */}
      <AnimatePresence>
        {selectedComponent && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-xl"
          >
            <div className="absolute inset-0 cursor-pointer" onClick={handleClose} />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative w-full max-w-6xl max-h-full"
            >
              <ComponentTabs 
                PreviewComponent={() => (
                  <DynamicPreview 
                    code={selectedComponent.code} 
                    componentName={selectedComponent.filename?.replace('.tsx', '') || selectedComponent.name.replace(/\s+/g, '')} 
                    interactive={true}
                  />
                )}
                codeString={codeString || selectedComponent.code || "// Fetching source..."}
                fileName={selectedComponent.filename}
                onClose={handleClose}
              />
            </motion.div>
          </motion.div>
        )}

        {isPlaygroundOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl"
          >
            <div className="absolute inset-0 cursor-pointer" onClick={() => setIsPlaygroundOpen(false)} />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative"
            >
              <PlaygroundModal onClose={() => setIsPlaygroundOpen(false)} />
            </motion.div>
          </motion.div>
        )}

        {componentToDelete && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-in fade-in duration-200"
          >
            <div className="absolute inset-0 cursor-pointer" onClick={() => setComponentToDelete(null)} />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative w-full max-w-md bg-[#0a0a0c]/90 border border-white/10 p-8 rounded-[2rem] shadow-[0_0_50px_rgba(0,0,0,0.8)] backdrop-blur-2xl z-20 flex flex-col gap-6"
            >
              <div className="flex flex-col gap-2">
                <h3 className="text-3xl font-extrabold text-white tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
                  Delete Component?
                </h3>
                <p className="text-sm text-foreground/60 leading-relaxed font-medium">
                  Are you sure you want to delete <span className="text-white font-semibold">"{componentToDelete.name}"</span>? This will permanently remove it from the database and delete its local workspace files.
                </p>
              </div>
              
              <div className="flex gap-3.5 justify-end">
                <button
                  onClick={() => setComponentToDelete(null)}
                  className="flex-1 sm:flex-initial px-5 py-3 rounded-xl border border-white/10 hover:bg-white/5 hover:border-white/20 text-white text-xs font-bold uppercase tracking-wider transition-all duration-300"
                  disabled={isDeleting}
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    setIsDeleting(true);
                    try {
                      const res = await fetch(`/api/components?id=${componentToDelete.id}`, {
                        method: 'DELETE',
                      });
                      if (res.ok) {
                        setComponentsData(prev => prev.filter(c => c.id !== componentToDelete.id));
                        setComponentToDelete(null);
                      } else {
                        console.error("Failed to delete component");
                      }
                    } catch (err) {
                      console.error("Error deleting component", err);
                    } finally {
                      setIsDeleting(false);
                    }
                  }}
                  className="flex-grow sm:flex-initial px-5 py-3 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white text-xs font-bold uppercase tracking-wider tracking-wider transition-all duration-300 shadow-[0_0_20px_rgba(244,63,94,0.2)] disabled:opacity-50 flex items-center justify-center gap-2"
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <span>Delete Permanently</span>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
