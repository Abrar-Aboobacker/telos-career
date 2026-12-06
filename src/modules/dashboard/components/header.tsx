"use client";

import { Sparkles, Terminal } from "lucide-react";

import { ThemeToggle } from "@/shared/components/theme-toggle";

interface HeaderProps {
  title?: string;
  subtitle?: string;
}

export function DashboardHeader({
  title = "Telemetry Overview",
  subtitle = "Continuous assessment, skill gap mapping & interview simulations",
}: HeaderProps) {
  return (
    <header className="h-14 border-b border-border px-6 flex items-center justify-between bg-background/80 backdrop-blur sticky top-0 z-10 transition-colors">
      <div className="flex items-center gap-3">
        <div>
          <h1 className="text-xs font-semibold text-foreground tracking-tight">{title}</h1>
          <p className="text-[11px] text-muted-foreground hidden sm:block">{subtitle}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-muted border border-border text-[11px] font-mono text-muted-foreground">
          <Terminal className="h-3 w-3 text-emerald-500" />
          <span>v1.0.0-prod</span>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-mono text-emerald-500">
          <Sparkles className="h-3 w-3" />
          <span>Gemini 2.0 Ready</span>
        </div>
        <ThemeToggle />
      </div>
    </header>
  );
}
