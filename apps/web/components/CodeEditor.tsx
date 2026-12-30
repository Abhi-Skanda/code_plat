"use client";
import { useState } from "react";
import Editor from "@monaco-editor/react";

export function CodeEditor() {
  const [code, setCode] = useState("# Read input with input() and print the answer\n");

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-white/15 bg-white/5">
      <div className="flex items-center justify-between px-4 py-2">
        <span className="text-sm text-white/70">Python</span>
         <div className="flex gap-2">
          <button
            disabled
            className="rounded-md border border-white/30 px-4 py-1 text-sm disabled:opacity-50"
          >
            Run
          </button>
          <button
            disabled
            className="rounded-md bg-white/90 px-4 py-1 text-sm text-black disabled:opacity-50"
          >
            Submit
          </button>
        </div>
      </div>
      <div className="min-h-0 flex-1">
        <Editor
          height="100%"
          language="python"
          theme="vs-dark"
          value={code}
          onChange={(value) => setCode(value ?? "")}
          options={{ minimap: { enabled: false }, fontSize: 14, automaticLayout: true }}
        />
      </div>
    </div>
  );
}