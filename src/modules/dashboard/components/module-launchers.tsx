import Link from "next/link";
import { Sparkles, ArrowUpRight, FileCheck2, ChevronRight, Layers } from "lucide-react";
import { Button } from "@/shared/components/ui/button";

export function ModuleLaunchers() {
  return (
    <div>
      <div className="flex items-center justify-between mb-3.5">
        <div>
          <h2 className="text-xs font-semibold text-foreground tracking-tight">
            CORE READINESS MODULES
          </h2>
          <p className="text-[11px] text-muted-foreground">
            Interactive AI subsystems for document synthesis, skill roadmaps, and adaptive voice interviews
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* TelosDelta Engine */}
        <div className="bg-card border border-border rounded-lg p-5 flex flex-col justify-between hover:border-muted-foreground/30 transition-colors relative group shadow-xs">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                ACTIVE SYNC
              </span>
              <Sparkles className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                TelosDelta Engine
                <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
              </h3>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                Vector semantic gap analysis comparing candidate text against target JD embeddings. Categorizes baseline vs differentiator skills.
              </p>
            </div>
          </div>
          <div className="pt-5 mt-4 border-t border-border flex items-center justify-between">
            <span className="text-[11px] font-mono text-muted-foreground">2 Sprints queued</span>
            <Button
              variant="outline"
              size="sm"
              asChild
              className="h-8 text-xs border-border text-foreground hover:bg-muted"
            >
              <Link href="/dashboard/delta">
                View Roadmap
                <ChevronRight className="ml-1 h-3 w-3" />
              </Link>
            </Button>
          </div>
        </div>

        {/* TelosCraft Studio */}
        <div className="bg-card border border-border rounded-lg p-5 flex flex-col justify-between hover:border-muted-foreground/30 transition-colors relative group shadow-xs">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted border border-border text-muted-foreground">
                ATS OPTIMIZED
              </span>
              <FileCheck2 className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                TelosCraft Studio
                <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
              </h3>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                Deterministic structure compliance and generative impact quantification with real-time split-pane ATS PDF export.
              </p>
            </div>
          </div>
          <div className="pt-5 mt-4 border-t border-border flex items-center justify-between">
            <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">Score: 88/100</span>
            <Button
              variant="outline"
              size="sm"
              asChild
              className="h-8 text-xs border-border text-foreground hover:bg-muted"
            >
              <Link href="/dashboard/craft">
                Open Studio
                <ChevronRight className="ml-1 h-3 w-3" />
              </Link>
            </Button>
          </div>
        </div>

        {/* TelosSim Simulator */}
        <div className="bg-card border border-border rounded-lg p-5 flex flex-col justify-between hover:border-muted-foreground/30 transition-colors relative group shadow-xs">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                REAL-TIME VOICE
              </span>
              <Layers className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                TelosSim Mock Voice
                <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
              </h3>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                Dynamic probing technical interviewer using Gemini 2.0 Flash. Evaluates candidate depth across full STAR evaluation matrix.
              </p>
            </div>
          </div>
          <div className="pt-5 mt-4 border-t border-border flex items-center justify-between">
            <span className="text-[11px] font-mono text-muted-foreground">Last turn: 8.3 STAR</span>
            <Button
              size="sm"
              asChild
              className="h-8 text-xs font-medium"
            >
              <Link href="/dashboard/sim">
                Start Simulation
                <ChevronRight className="ml-1 h-3 w-3" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
