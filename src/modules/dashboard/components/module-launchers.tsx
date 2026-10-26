import Link from "next/link";
import { Sparkles, ArrowUpRight, FileCheck2, ChevronRight, Layers } from "lucide-react";
import { Button } from "@/shared/components/ui/button";

export function ModuleLaunchers() {
  return (
    <div>
      <div className="flex items-center justify-between mb-3.5">
        <div>
          <h2 className="text-xs font-semibold text-zinc-200 tracking-tight">
            CORE READINESS MODULES
          </h2>
          <p className="text-[11px] text-zinc-500">
            Interactive AI subsystems for document synthesis, skill roadmaps, and adaptive voice interviews
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* TelosDelta Engine */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-5 flex flex-col justify-between hover:border-zinc-700 transition-colors relative group">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                ACTIVE SYNC
              </span>
              <Sparkles className="h-4 w-4 text-zinc-500 group-hover:text-zinc-200 transition-colors" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-1.5">
                TelosDelta Engine
                <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500 group-hover:text-zinc-200 transition-colors" />
              </h3>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                Vector semantic gap analysis comparing candidate text against target JD embeddings. Categorizes baseline vs differentiator skills.
              </p>
            </div>
          </div>
          <div className="pt-5 mt-4 border-t border-zinc-800/80 flex items-center justify-between">
            <span className="text-[11px] font-mono text-zinc-500">2 Sprints queued</span>
            <Button
              variant="outline"
              size="sm"
              asChild
              className="h-8 text-xs bg-zinc-950 border-zinc-800 text-zinc-200 hover:bg-zinc-800 hover:text-zinc-100"
            >
              <Link href="/dashboard/delta">
                View Roadmap
                <ChevronRight className="ml-1 h-3 w-3" />
              </Link>
            </Button>
          </div>
        </div>

        {/* TelosCraft Studio */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-5 flex flex-col justify-between hover:border-zinc-700 transition-colors relative group">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-300">
                ATS OPTIMIZED
              </span>
              <FileCheck2 className="h-4 w-4 text-zinc-500 group-hover:text-zinc-200 transition-colors" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-1.5">
                TelosCraft Studio
                <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500 group-hover:text-zinc-200 transition-colors" />
              </h3>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                Deterministic structure compliance and generative impact quantification with real-time split-pane ATS PDF export.
              </p>
            </div>
          </div>
          <div className="pt-5 mt-4 border-t border-zinc-800/80 flex items-center justify-between">
            <span className="text-[11px] font-mono text-emerald-400">Score: 88/100</span>
            <Button
              variant="outline"
              size="sm"
              asChild
              className="h-8 text-xs bg-zinc-950 border-zinc-800 text-zinc-200 hover:bg-zinc-800 hover:text-zinc-100"
            >
              <Link href="/dashboard/craft">
                Open Studio
                <ChevronRight className="ml-1 h-3 w-3" />
              </Link>
            </Button>
          </div>
        </div>

        {/* TelosSim Simulator */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-5 flex flex-col justify-between hover:border-zinc-700 transition-colors relative group">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                REAL-TIME VOICE
              </span>
              <Layers className="h-4 w-4 text-zinc-500 group-hover:text-zinc-200 transition-colors" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-1.5">
                TelosSim Mock Voice
                <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500 group-hover:text-zinc-200 transition-colors" />
              </h3>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                Dynamic probing technical interviewer using Gemini 2.0 Flash. Evaluates candidate depth across full STAR evaluation matrix.
              </p>
            </div>
          </div>
          <div className="pt-5 mt-4 border-t border-zinc-800/80 flex items-center justify-between">
            <span className="text-[11px] font-mono text-zinc-500">Last turn: 8.3 STAR</span>
            <Button
              size="sm"
              asChild
              className="h-8 text-xs bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-medium"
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
