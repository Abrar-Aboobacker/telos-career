"use client";

import React from "react";
import { Calendar, Clock, Milestone } from "lucide-react";

import type { WeeklySprint } from "@/lib/validators/roadmap.validator";

export interface RoadmapTimelineProps {
  weeklySprints: WeeklySprint[];
}

export function RoadmapTimeline({ weeklySprints }: RoadmapTimelineProps) {
  if (!weeklySprints || weeklySprints.length === 0) {
    return null;
  }

  return (
    <div className="rounded-lg bg-card border border-border p-5 space-y-4 shadow-xs">
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground font-mono flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 text-foreground" />
            4-Week Competency Sprint Roadmap
          </h3>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Progressive hands-on curriculum from foundation to benchmark readiness
          </p>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground border border-border">
          4 SPRINTS
        </span>
      </div>

      <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-px before:bg-border">
        {weeklySprints.map((sprint) => (
          <div key={sprint.week} className="relative group">
            {/* Step marker node */}
            <div className="absolute -left-6 top-1.5 h-5 w-5 rounded-full bg-background border-2 border-primary flex items-center justify-center text-[10px] font-mono font-bold text-foreground">
              {sprint.week}
            </div>

            <div className="p-4 rounded-lg bg-muted/20 border border-border space-y-3 group-hover:border-foreground/20 transition-all">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-primary text-primary-foreground font-semibold">
                    WEEK {sprint.week}
                  </span>
                  <h4 className="text-xs font-semibold text-foreground tracking-tight">
                    {sprint.focus}
                  </h4>
                </div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground px-2 py-0.5 rounded bg-muted border border-border shrink-0 self-start sm:self-auto">
                  <Clock className="h-3 w-3" />
                  <span>{sprint.estimatedHours} hrs</span>
                </div>
              </div>

              {/* Concrete deliverable */}
              <div className="p-3 rounded-md bg-background border border-border flex items-start gap-2.5">
                <Milestone className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <div className="space-y-0.5 min-w-0">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-500 font-semibold block">
                    Concrete Production Deliverable
                  </span>
                  <p className="text-xs text-foreground font-medium leading-relaxed">
                    {sprint.deliverable}
                  </p>
                </div>
              </div>

              {/* Key concepts */}
              {sprint.keyConcepts && sprint.keyConcepts.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase mr-1">
                    Key Concepts:
                  </span>
                  {sprint.keyConcepts.map((concept, cIdx) => (
                    <span
                      key={cIdx}
                      className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted/80 text-foreground border border-border"
                    >
                      {concept}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default RoadmapTimeline;
