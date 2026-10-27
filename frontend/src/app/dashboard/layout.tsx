import React from "react";
import { SaaSSidebar } from "@/components/ui/SaaSSidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background flex">
      <SaaSSidebar />
      <main 
        className="flex-1 ml-64 p-8 overflow-y-auto h-screen transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{ paddingRight: 'calc(var(--right-sidebar-width, 0px) + 2rem)' }}
      >
        {children}
      </main>
    </div>
  );
}
