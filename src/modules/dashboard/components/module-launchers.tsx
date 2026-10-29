import { ArrowUpRight, ChevronRight, Compass,FileCheck2, Mic, Sparkles } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/shared/components/ui/button";

export function ModuleLaunchers() {
  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xs font-semibold text-foreground tracking-tight uppercase font-mono">
            CORE READINESS MODULES
          </h2>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Deterministic document synthesis, vector gap mapping, and adaptive AI interview simulation
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* TelosDelta Engine */}
        <div className="group relative bg-card border border-border rounded-lg p-5 flex flex-col justify-between hover:border-foreground/25 transition-all duration-200 overflow-hidden shadow-xs">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent group-hover:via-emerald-500/40 transition-all" />

          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-medium">
                DELTA VECTOR
              </span>
              <Compass className="h-4 w-4 text-muted-foreground group-hover:text-emerald-500 transition-colors" />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5 group-hover:text-foreground">
                TelosDelta Engine
                <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </h3>
              <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                Vector semantic gap analysis comparing candidate text against target JD embeddings. Categorizes baseline vs differentiator skills.
              </p>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-border flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>2 Sprints Queued</span>
            </div>
            <Link
              href="/dashboard/delta"
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: "h-8 text-xs border-border text-foreground hover:bg-muted font-medium",
              })}
            >
              View Roadmap
              <ChevronRight className="ml-1 h-3 w-3" />
            </Link>
          </div>
        </div>

        {/* TelosCraft Studio */}
        <div className="group relative bg-card border border-border rounded-lg p-5 flex flex-col justify-between hover:border-foreground/25 transition-all duration-200 overflow-hidden shadow-xs">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-border to-transparent group-hover:via-foreground/20 transition-all" />

          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted border border-border text-muted-foreground font-medium">
                SPLIT-PANE ATS
              </span>
              <FileCheck2 className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5 group-hover:text-foreground">
                TelosCraft Studio
                <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </h3>
              <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                Deterministic structure compliance and generative impact quantification with real-time split-pane ATS PDF export.
              </p>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-border flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
              <Sparkles className="h-3 w-3" />
              <span>Score: 88/100</span>
            </div>
            <Link
              href="/dashboard/craft"
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: "h-8 text-xs border-border text-foreground hover:bg-muted font-medium",
              })}
            >
              Open Studio
              <ChevronRight className="ml-1 h-3 w-3" />
            </Link>
          </div>
        </div>

        {/* TelosSim Simulator */}
        <div className="group relative bg-card border border-border rounded-lg p-5 flex flex-col justify-between hover:border-foreground/25 transition-all duration-200 overflow-hidden shadow-xs">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent group-hover:via-emerald-500/40 transition-all" />

          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-medium">
                ADAPTIVE PROBING
              </span>
              <Mic className="h-4 w-4 text-muted-foreground group-hover:text-emerald-500 transition-colors" />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5 group-hover:text-foreground">
                TelosSim Mock Voice
                <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </h3>
              <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                Dynamic probing technical interviewer using Gemini 2.0 Flash. Evaluates candidate depth across full STAR evaluation matrix.
              </p>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-border flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Turn: 8.3 STAR</span>
            </div>
            <Link
              href="/dashboard/sim"
              className={buttonVariants({
                size: "sm",
                className: "h-8 text-xs font-medium",
              })}
            >
              Start Simulation
              <ChevronRight className="ml-1 h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
