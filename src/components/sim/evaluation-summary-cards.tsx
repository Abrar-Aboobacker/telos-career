"use client";

import React from "react";
import { CheckCircle2, TrendingUp } from "lucide-react";

import { StarRadarChart } from "@/components/sim/star-radar-chart";
import { Card } from "@/shared/components/ui/card";

export interface EvaluationSummaryCardsProps {
  starRubric: { situation: number; task: number; action: number; result: number };
  feedbackSummary: string;
  strengths: string[];
  growthAreas: string[];
  className?: string;
}

export function EvaluationSummaryCards({
  starRubric,
  feedbackSummary,
  strengths,
  growthAreas,
  className = "",
}: EvaluationSummaryCardsProps) {
  return (
    <div className={`space-y-6 ${className}`}>
      {/* STAR Radar Card */}
      <Card className="p-5 border-border bg-card/80 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider font-mono text-foreground">
            STAR Competency Radar
          </span>
          <span className="text-[11px] font-mono text-muted-foreground">0–10 Scale</span>
        </div>
        <StarRadarChart rubric={starRubric} />
        <div className="grid grid-cols-4 gap-2 pt-2 border-t border-border/60 text-center font-mono">
          <div className="p-1.5 rounded bg-muted/40 border border-border/60">
            <span className="text-[10px] text-muted-foreground block">SITUATION</span>
            <span className="text-xs font-bold text-foreground">{starRubric.situation}/10</span>
          </div>
          <div className="p-1.5 rounded bg-muted/40 border border-border/60">
            <span className="text-[10px] text-muted-foreground block">TASK</span>
            <span className="text-xs font-bold text-foreground">{starRubric.task}/10</span>
          </div>
          <div className="p-1.5 rounded bg-muted/40 border border-border/60">
            <span className="text-[10px] text-muted-foreground block">ACTION</span>
            <span className="text-xs font-bold text-foreground">{starRubric.action}/10</span>
          </div>
          <div className="p-1.5 rounded bg-muted/40 border border-border/60">
            <span className="text-[10px] text-muted-foreground block">RESULT</span>
            <span className="text-xs font-bold text-foreground">{starRubric.result}/10</span>
          </div>
        </div>
      </Card>

      {/* Executive Summary */}
      <Card className="p-5 border-border bg-card/80 space-y-2.5 shadow-xs">
        <span className="text-xs font-semibold uppercase tracking-wider font-mono text-foreground block">
          Executive Evaluation Summary
        </span>
        <p className="text-xs leading-relaxed text-foreground/90 whitespace-pre-wrap font-sans">
          {feedbackSummary}
        </p>
      </Card>

      {/* Strengths & Growth Areas */}
      <Card className="p-5 border-border bg-card/80 space-y-4 shadow-xs">
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold font-mono text-emerald-500 dark:text-emerald-400 uppercase">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Key Strengths</span>
          </div>
          <ul className="space-y-1.5">
            {strengths.map((str, idx) => (
              <li key={idx} className="text-xs text-foreground/90 flex items-start gap-2 leading-relaxed">
                <span className="text-emerald-500 font-bold shrink-0">✓</span>
                <span>{str}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-3 border-t border-border/60 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold font-mono text-amber-500 dark:text-amber-400 uppercase">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>Targeted Growth Areas</span>
          </div>
          <ul className="space-y-1.5">
            {growthAreas.map((area, idx) => (
              <li key={idx} className="text-xs text-foreground/90 flex items-start gap-2 leading-relaxed">
                <span className="text-amber-500 font-bold shrink-0">→</span>
                <span>{area}</span>
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </div>
  );
}

export default EvaluationSummaryCards;

