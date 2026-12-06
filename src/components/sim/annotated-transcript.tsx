"use client";

import React from "react";
import { AlertTriangle, Bot, CheckCircle2, Info, User } from "lucide-react";

import { Badge } from "@/shared/components/ui/badge";

export interface TurnData {
  role: "ai" | "candidate";
  content: string;
  timestamp?: Date | string;
}

export interface AnnotationItem {
  turnIndex: number;
  feedback: string;
  impactTag: "strong" | "needs_work" | "neutral";
}

export interface AnnotatedTranscriptProps {
  turns: TurnData[];
  annotatedTurns?: AnnotationItem[];
  className?: string;
}

export function AnnotatedTranscript({
  turns,
  annotatedTurns = [],
  className = "",
}: AnnotatedTranscriptProps) {
  const getImpactBadge = (tag: "strong" | "needs_work" | "neutral") => {
    if (tag === "strong") {
      return {
        label: "Strong Response",
        className: "bg-emerald-500/10 text-emerald-500 border-emerald-500/30",
        icon: CheckCircle2,
      };
    }
    if (tag === "needs_work") {
      return {
        label: "Needs Work",
        className: "bg-amber-500/10 text-amber-500 border-amber-500/30",
        icon: AlertTriangle,
      };
    }
    return {
      label: "Neutral",
      className: "bg-muted text-muted-foreground border-border",
      icon: Info,
    };
  };

  return (
    <div className={`space-y-4 overflow-y-auto pr-1 ${className}`}>
      {turns.map((turn, idx) => {
        const isCandidate = turn.role === "candidate";
        let annotation: AnnotationItem | undefined;

        if (isCandidate) {
          const candidateTurnNumber = turns
            .slice(0, idx + 1)
            .filter((t) => t.role === "candidate").length;
          annotation = annotatedTurns.find((a) => a.turnIndex === candidateTurnNumber);
        }

        const badgeInfo = annotation ? getImpactBadge(annotation.impactTag) : null;
        const BadgeIcon = badgeInfo?.icon;

        return (
          <div
            key={idx}
            className={`p-4 rounded-xl border transition-all ${
              isCandidate
                ? "bg-card/90 border-border shadow-xs"
                : "bg-muted/30 border-border/60 text-muted-foreground"
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <div
                  className={`h-6 w-6 rounded-md flex items-center justify-center border ${
                    isCandidate
                      ? "bg-emerald-950/40 border-emerald-800/40 text-emerald-400"
                      : "bg-zinc-800 border-zinc-700 text-zinc-200"
                  }`}
                >
                  {isCandidate ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                </div>
                <span className="text-xs font-semibold text-foreground font-mono">
                  {isCandidate ? "Candidate Response" : "AI Technical Interviewer"}
                </span>
              </div>

              {badgeInfo && BadgeIcon && (
                <Badge
                  variant="outline"
                  className={`text-[10px] uppercase font-mono px-2 py-0.5 flex items-center gap-1 ${badgeInfo.className}`}
                >
                  <BadgeIcon className="h-3 w-3" />
                  <span>{badgeInfo.label}</span>
                </Badge>
              )}
            </div>

            <div className="text-sm leading-relaxed text-foreground whitespace-pre-wrap pl-8">
              {turn.content}
            </div>

            {annotation && (
              <div className="mt-3 ml-8 p-3 rounded-lg border border-border/80 bg-background/80 space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] font-mono font-medium text-foreground">
                  <span className="text-emerald-500">✦</span>
                  <span>Staff Bar Raiser Feedback</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {annotation.feedback}
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default AnnotatedTranscript;
