"use client";

import React, { useState } from "react";
import { Check, CheckCircle2, Copy, ShieldAlert,Sparkles, Terminal } from "lucide-react";

import type { MissingSkillItem } from "@/lib/validators/delta.validator";
import { Button } from "@/shared/components/ui/button";

export interface GapStratifierProps {
  missingSkills: MissingSkillItem[];
  matchedSkills?: string[];
}

export function GapStratifier({ missingSkills, matchedSkills = [] }: GapStratifierProps) {
  const [activeTab, setActiveTab] = useState<"differentiators" | "baseline" | "matched">("differentiators");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const differentiators = missingSkills.filter((s) => s.tier === "differentiator");
  const baselines = missingSkills.filter((s) => s.tier === "baseline");

  const handleCopyPitch = async (pitch: string, index: number) => {
    await navigator.clipboard.writeText(pitch);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="rounded-lg bg-card border border-border p-5 space-y-4 shadow-xs">
      {/* Header & Segmented Tabs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-border">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground font-mono flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            Competency Stratification Matrix
          </h3>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Differentiator leverage gaps vs. baseline prerequisites
          </p>
        </div>

        <div className="flex items-center rounded-lg bg-muted p-0.5 border border-border text-xs font-mono">
          <button
            onClick={() => setActiveTab("differentiators")}
            className={`px-2.5 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
              activeTab === "differentiators"
                ? "bg-background text-foreground shadow-xs border border-border/50 font-medium"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <span>Differentiators</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20">
              {differentiators.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("baseline")}
            className={`px-2.5 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
              activeTab === "baseline"
                ? "bg-background text-foreground shadow-xs border border-border/50 font-medium"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <span>Baselines</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-muted text-muted-foreground border border-border">
              {baselines.length}
            </span>
          </button>

          {matchedSkills.length > 0 && (
            <button
              onClick={() => setActiveTab("matched")}
              className={`px-2.5 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
                activeTab === "matched"
                  ? "bg-background text-foreground shadow-xs border border-border/50 font-medium"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span>Matched</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                {matchedSkills.length}
              </span>
            </button>
          )}
        </div>
      </div>

      {activeTab === "differentiators" && (
        <div className="space-y-3">
          {differentiators.length === 0 ? (
            <p className="text-xs text-muted-foreground py-4 text-center font-mono">
              No standout differentiator gaps detected. Strong architectural profile.
            </p>
          ) : (
            differentiators.map((item, idx) => (
              <div key={idx} className="p-3.5 rounded-lg bg-muted/30 border border-border space-y-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold font-mono text-foreground">{item.skill}</span>
                  <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 font-medium uppercase">
                    DIFFERENTIATOR
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded bg-background border border-border space-y-1">
                    <span className="text-[10px] font-mono uppercase text-muted-foreground font-semibold block">
                      Architectural Rationale
                    </span>
                    <p className="text-xs text-foreground leading-relaxed">{item.whyCrucial}</p>
                  </div>
                  <div className="p-2.5 rounded bg-background border border-border space-y-1">
                    <span className="text-[10px] font-mono uppercase text-emerald-500 font-semibold block">
                      Hands-On Deliverable
                    </span>
                    <p className="text-xs text-foreground leading-relaxed">{item.miniProject}</p>
                  </div>
                </div>
                <div className="p-2.5 rounded bg-background border border-border flex items-start justify-between gap-3">
                  <div className="space-y-1 flex-1">
                    <span className="text-[10px] font-mono uppercase text-amber-500 font-semibold flex items-center gap-1">
                      <Terminal className="h-3 w-3" /> Interview Pitch (Trade-Off Aware)
                    </span>
                    <p className="text-xs text-foreground italic leading-relaxed">&ldquo;{item.interviewPitch}&rdquo;</p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleCopyPitch(item.interviewPitch, idx)}
                    className="h-7 text-xs border-border text-foreground hover:bg-muted shrink-0"
                  >
                    {copiedIndex === idx ? <><Check className="h-3 w-3 mr-1 text-emerald-500" /> Copied</> : <><Copy className="h-3 w-3 mr-1" /> Copy Pitch</>}
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "baseline" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {baselines.length === 0 ? (
            <p className="text-xs text-muted-foreground py-4 text-center col-span-2 font-mono">
              All baseline engineering fundamentals are satisfied.
            </p>
          ) : (
            baselines.map((item, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-muted/20 border border-border flex items-start gap-2.5">
                <ShieldAlert className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold font-mono text-foreground truncate">{item.skill}</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-muted text-muted-foreground border border-border uppercase">
                      BASELINE
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">{item.whyCrucial}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "matched" && (
        <div className="flex flex-wrap gap-2 pt-1">
          {matchedSkills.map((skill, idx) => (
            <div key={idx} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-mono">
              <CheckCircle2 className="h-3 w-3" />
              <span>{skill}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default GapStratifier;
