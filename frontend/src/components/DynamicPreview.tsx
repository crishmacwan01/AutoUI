"use client";

import React from 'react';
import { LiveProvider, LiveError, LivePreview } from 'react-live';
import * as LucideIcons from 'lucide-react';
import * as ReactIcons from 'react-icons/fc';
import * as BsIcons from 'react-icons/bs';
import * as FaIcons from 'react-icons/fa';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useSession, signIn, signOut } from 'next-auth/react';
import { COMPONENTS_META } from '@/lib/componentsMeta';

// Strip imports and exports so react-live can evaluate the raw component code
function prepareCodeForLive(code: string, componentName: string) {
  if (!code || !code.trim()) return '';

  let cleaned = code
    .replace(/import\s+[\s\S]*?from\s+['"].*?['"];?/g, '') // remove all imports including multiline
    .replace(/export\s+default\s+function/g, 'function') // remove default export
    .replace(/export\s+default\s+[a-zA-Z0-9_$]+;?/g, '') // remove export default Identifier
    .replace(/export\s+const\s+/g, 'const ') // remove const export
    .replace(/export\s+function\s+/g, 'function ') // remove function export
    .replace(/export\s+interface\s+[\s\S]*?\{[\s\S]*?\}/g, '') // remove interfaces
    .replace(/interface\s+[\s\S]*?\{[\s\S]*?\}/g, '')
    .replace(/export\s+type\s+[^;]+;/g, '')
    .replace(/type\s+[^;]+;/g, '')
    .replace(/"use client";?/g, '') // remove use client directive
    .replace(/<style\s+jsx[^>]*>/gi, '<style>') // fix: remove jsx attribute from style tag
    .trim();

  // For react-live to render, we append a render() call with the component
  return `
    ${cleaned}
    render(
      <${componentName} isPreview={true}>
        <div className="p-4 text-xs text-foreground/70 text-center">Interactive Item</div>
      </${componentName}>
    );
  `;
}

interface DynamicPreviewProps {
  code: string;
  componentName: string;
  interactive?: boolean;
}

export default function DynamicPreview({ code, componentName, interactive = false }: DynamicPreviewProps) {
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
    useRouter,
    usePathname,
    useTheme,
    useSession,
    signIn,
    signOut,
    COMPONENTS_META,
    ...LucideIcons, 
    ...ReactIcons,
    ...BsIcons,
    ...FaIcons,
    Link
  };

  const runnableCode = prepareCodeForLive(code, componentName);

  return (
    <LiveProvider code={runnableCode} scope={scope} noInline={true}>
      <div className="w-full h-full flex flex-col items-center justify-center transform origin-center">
        <LivePreview className={`w-full h-full flex items-center justify-center ${interactive ? "" : "pointer-events-none"}`} />
        <LiveError className="absolute bottom-0 left-0 right-0 bg-red-900/80 text-white p-2 text-xs overflow-auto max-h-32 z-50 rounded-b-xl" />
      </div>
    </LiveProvider>
  );
}
