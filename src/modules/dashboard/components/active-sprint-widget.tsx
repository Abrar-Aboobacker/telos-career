import React from "react";
import { ArrowRight, Calendar, ChevronRight, Compass, Terminal } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";

import type { ActiveSprintData } from "../repositories/dashboard.repository";

interface ActiveSprintWidgetProps {
  activeSprint: ActiveSprintData | null;
  targetRole?: string;
}

export function ActiveSprintWidget({ activeSprint, targetRole }: ActiveSprintWidgetProps) {
  if (!activeSprint) {
    return (
      <Card className="p-5 border-border bg-card/60 relative overflow-hidden transition-all hover:border-foreground/20">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/50 text-muted-foreground">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-foreground tracking-tight">
                  No Active 4-Week Learning Roadmap
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border">
                  TELOSDELTA
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1 max-w-xl leading-relaxed">
                Run a vector gap analysis comparing your resume against target job description embeddings to generate an intense, 4-week architectural milestone progression.
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/delta"
            className={buttonVariants({
              size: "sm",
              className: "font-mono text-xs shrink-0 flex items-center gap-1.5",
            })}
          >
            <span>Launch TelosDelta</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <Card className="group relative bg-card border border-border p-5 rounded-lg overflow-hidden transition-all duration-200 hover:border-foreground/20 shadow-xs">
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent transition-all" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border/60">
        <div className="flex items-center gap-2.5">
          <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
            WEEK {activeSprint.week} ACTIVE SPRINT
          </span>
          <span className="text-xs font-mono text-muted-foreground">
            Target: {targetRole || "Software Engineer"}
          </span>
        </div>

        <Link
          href="/dashboard/delta"
          className="text-xs font-mono text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors group/link"
        >
          <span>View 4-Week Progression</span>
          <ChevronRight className="h-3.5 w-3.5 group-hover/link:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      <div className="pt-3.5 space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground tracking-tight">
            {activeSprint.focus}
          </h3>
          <div className="mt-2 p-3 rounded-lg bg-muted/40 border border-border/60 flex items-start gap-2.5">
            <Terminal className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed text-foreground/90 font-sans">
              <span className="font-semibold font-mono text-foreground mr-1.5">Deliverable:</span>
              {activeSprint.deliverable}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {activeSprint.keyConcepts && activeSprint.keyConcepts.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {activeSprint.keyConcepts.slice(0, 4).map((concept, idx) => (
                <span
                  key={idx}
                  className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted/60 text-muted-foreground border border-border/80"
                >
                  {concept}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground ml-auto">
            <Calendar className="h-3.5 w-3.5" />
            <span>{activeSprint.estimatedHours || 15} hrs estimated</span>
          </div>
        </div>
      </div>
    </Card>
  );
}

export default ActiveSprintWidget;
