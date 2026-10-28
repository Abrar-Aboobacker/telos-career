"use client";

import React from "react";
import { Wrench } from "lucide-react";

interface EditorSkillsProps {
  skills: string[];
  onChange: (updated: string[]) => void;
}

export function EditorSkillsSection({ skills, onChange }: EditorSkillsProps) {
  return (
    <div className="p-4 rounded-lg bg-zinc-900 border border-zinc-800 space-y-3 shadow-xs">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400 font-mono">
        <Wrench className="h-3.5 w-3.5 text-zinc-100" />
        <span>Technical Skills</span>
      </div>
      <textarea
        rows={3}
        value={skills.join(", ")}
        onChange={(e) => {
          const list = e.target.value
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
          onChange(list);
        }}
        placeholder="TypeScript, Next.js, Node.js, MongoDB, Docker..."
        className="w-full text-xs p-2.5 rounded bg-zinc-950 border border-zinc-800 text-zinc-100 resize-none focus:outline-none focus:border-zinc-600 font-mono"
      />
    </div>
  );
}
