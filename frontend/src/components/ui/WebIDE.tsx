import React from 'react';
import Editor from '@monaco-editor/react';
import { Loader2 } from 'lucide-react';

interface WebIDEProps {
  code: string;
  onChange: (value: string | undefined) => void;
  headerActions?: React.ReactNode;
}

export default function WebIDE({ code, onChange, headerActions }: WebIDEProps) {
  return (
    <div className="flex flex-col h-full bg-[#0a0a0c]">
      <div className="bg-[#111116] border-b border-white/5 px-6 py-3 text-xs font-mono text-primary flex justify-between items-center z-10">
        <span>Monaco Editor</span>
        <div className="flex items-center gap-3">
          {headerActions}
          <span className="text-foreground/40 text-[10px]">TypeScript / React</span>
        </div>
      </div>
      <div className="flex-grow overflow-hidden relative">
        <Editor
          height="100%"
          defaultLanguage="typescript"
          theme="vs-dark"
          value={code}
          onChange={onChange}
          loading={
            <div className="flex items-center justify-center h-full w-full bg-[#0a0a0c] text-primary">
              <Loader2 className="w-6 h-6 animate-spin mr-2" />
              <span className="text-sm font-mono">Loading Editor...</span>
            </div>
          }
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
            wordWrap: 'on',
            padding: { top: 16 },
            lineNumbersMinChars: 3,
            scrollBeyondLastLine: false,
            smoothScrolling: true,
            cursorBlinking: 'smooth',
            formatOnPaste: true,
            suggestOnTriggerCharacters: true,
          }}
        />
      </div>
    </div>
  );
}
