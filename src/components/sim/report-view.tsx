"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeft, Loader2, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { AnnotatedTranscript } from "@/components/sim/annotated-transcript";
import { EvaluationSummaryCards } from "@/components/sim/evaluation-summary-cards";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";

interface ReportPayload {
  overallScore: number;
  starRubric: { situation: number; task: number; action: number; result: number };
  feedbackSummary: string;
  strengths: string[];
  growthAreas: string[];
  annotatedTurns: Array<{
    turnIndex: number;
    feedback: string;
    impactTag: "strong" | "needs_work" | "neutral";
  }>;
  interview: {
    _id: string;
    jobRole: string;
    difficulty?: string;
    turns: Array<{ role: "ai" | "candidate"; content: string; timestamp?: string }>;
  };
}

export function ReportView({ interviewId }: { interviewId: string }) {
  const router = useRouter();
  const [data, setData] = useState<ReportPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    async function loadReport() {
      try {
        setLoading(true);
        const res = await fetch(`/api/interviews/${interviewId}/evaluate`);
        const json = (await res.json()) as ReportPayload & { error?: string };
        if (!res.ok || json.error) throw new Error(json.error || "Failed to load report");
        if (isMounted) setData(json);
      } catch (err) {
        if (isMounted) setError(err instanceof Error ? err.message : "Error evaluating session");
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    void loadReport();
    return () => {
      isMounted = false;
    };
  }, [interviewId]);

  if (loading) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background text-foreground dark:bg-zinc-950 p-6">
        <Loader2 className="h-9 w-9 animate-spin text-emerald-500 mb-3" />
        <h2 className="text-sm font-semibold tracking-tight text-foreground font-mono">
          Staff Bar Raiser Evaluating Transcript...
        </h2>
        <p className="text-xs text-muted-foreground mt-1">
          Synthesizing STAR metrics, failure-mode awareness, and system depth.
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-background dark:bg-zinc-950">
        <p className="text-sm text-rose-500 mb-4">{error || "Interview report not found"}</p>
        <Button size="sm" onClick={() => router.push("/dashboard/sim")} className="font-mono text-xs">
          Return to Sim Launchpad
        </Button>
      </div>
    );
  }

  const { overallScore, starRubric, feedbackSummary, strengths, growthAreas, annotatedTurns, interview } = data;

  return (
    <div className="min-h-screen bg-background text-foreground dark:bg-zinc-950 flex flex-col">
      {/* Top Bar */}
      <header className="h-16 border-b border-border/80 bg-card/70 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4 min-w-0">
          <Link
            href="/dashboard/sim"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="flex items-center gap-2.5 truncate">
            <h1 className="text-sm font-semibold text-foreground tracking-tight truncate">
              {interview.jobRole}
            </h1>
            <Badge variant="outline" className="text-[10px] uppercase font-mono px-2 py-0 border-border">
              {interview.difficulty || "senior"}
            </Badge>
          </div>
        </div>

        <div className="flex items-center gap-4 sm:gap-6">
          <div className="flex items-center gap-2 bg-muted/50 border border-border/80 px-3 py-1 rounded-lg">
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono">
              Readiness Score
            </span>
            <span className="text-lg font-bold font-mono text-emerald-500 dark:text-emerald-400">
              {overallScore}
              <span className="text-xs text-muted-foreground font-normal">/100</span>
            </span>
          </div>

          <Button
            size="sm"
            onClick={() => router.push("/dashboard/sim")}
            className="h-8 px-3 text-xs font-mono font-medium flex items-center gap-1.5 bg-foreground text-background hover:bg-foreground/90 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Retake Interview</span>
          </Button>
        </div>
      </header>

      {/* Main Split Content: Left 40% & Right 60% */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 40% */}
          <div className="lg:col-span-5">
            <EvaluationSummaryCards
              starRubric={starRubric}
              feedbackSummary={feedbackSummary}
              strengths={strengths}
              growthAreas={growthAreas}
            />
          </div>

          {/* Right 60% */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider font-mono text-foreground">
                Annotated Interview Transcript
              </span>
              <span className="text-[11px] font-mono text-muted-foreground">
                {interview.turns.length} turns recorded
              </span>
            </div>
            <AnnotatedTranscript turns={interview.turns} annotatedTurns={annotatedTurns} />
          </div>
        </div>
      </main>
    </div>
  );
}

export default ReportView;
