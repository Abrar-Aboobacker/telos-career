"use client";

import { Sparkles, Terminal } from "lucide-react";

interface HeaderProps {
  title?: string;
  subtitle?: string;
}

export function DashboardHeader({
  title = "Telemetry Overview",
  subtitle = "Continuous assessment, skill gap mapping & interview simulations",
}: HeaderProps) {
  return (
    <header className="h-14 border-b border-zinc-800/80 px-6 flex items-center justify-between bg-zinc-950/70 backdrop-blur sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <div>
          <h1 className="text-xs font-semibold text-zinc-100 tracking-tight">{title}</h1>
          <p className="text-[11px] text-zinc-500 hidden sm:block">{subtitle}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-zinc-900 border border-zinc-800 text-[11px] font-mono text-zinc-400">
          <Terminal className="h-3 w-3 text-emerald-400" />
          <span>v1.0.0-prod</span>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-mono text-emerald-400">
          <Sparkles className="h-3 w-3" />
          <span>Gemini 2.0 Ready</span>
        </div>
      </div>
    </header>
  );
}
