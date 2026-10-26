"use client";

import React, { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/shared/components/ui/sheet";
import { Button } from "@/shared/components/ui/button";
import { Sparkles, Loader2, Check, ArrowRight } from "lucide-react";
import { apiClient } from "@/shared/lib/api-client";
import { RefinedBulletOutput } from "../validators/bullet.validator";

interface BulletRefinerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  originalBullet: string;
  targetRole: string;
  contextSkills?: string[];
  onApply: (refinedBullet: string) => void;
}

export function BulletRefinerModal({
  open,
  onOpenChange,
  originalBullet,
  targetRole,
  contextSkills = [],
  onApply,
}: BulletRefinerModalProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RefinedBulletOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [appliedIndex, setAppliedIndex] = useState<number | null>(null);

  const handleRefine = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    setAppliedIndex(null);

    const res = await apiClient<{ success: boolean; data: RefinedBulletOutput }>(
      "/api/resumes/refine-bullet",
      {
        method: "POST",
        body: JSON.stringify({
          originalBullet,
          targetRole,
          contextSkills,
        }),
      }
    );

    setLoading(false);
    if (res.data?.data) {
      setResult(res.data.data);
    } else {
      setError(res.error || "Failed to generate refined bullet points");
    }
  };

  const handleApply = (bullet: string, idx: number) => {
    setAppliedIndex(idx);
    onApply(bullet);
    setTimeout(() => {
      onOpenChange(false);
    }, 400);
  };

  const typeLabels: Record<string, { label: string; badge: string }> = {
    metric_driven: {
      label: "Metric Driven",
      badge: "QUANTIFIED ROI",
    },
    technical_leadership: {
      label: "Technical Leadership",
      badge: "OWNERSHIP & STANDARDS",
    },
    architecture_scale: {
      label: "Architecture & Scale",
      badge: "SYSTEM DESIGN",
    },
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-xl w-full bg-background border-l border-border p-6 overflow-y-auto">
        <SheetHeader className="space-y-1.5 pb-4 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              <Sparkles className="h-4 w-4" />
            </span>
            <SheetTitle className="text-sm font-semibold tracking-tight text-foreground">
              Google XYZ Bullet Refiner
            </SheetTitle>
          </div>
          <SheetDescription className="text-xs text-muted-foreground">
            Transforms weak statements into: &ldquo;Accomplished [X] as measured by [Y], by doing [Z]&rdquo;
          </SheetDescription>
        </SheetHeader>

        <div className="py-5 space-y-5">
          {/* Original Source */}
          <div className="p-3.5 rounded-lg bg-card border border-border space-y-1.5">
            <span className="text-[10px] font-mono tracking-wider uppercase text-muted-foreground font-medium">
              CURRENT BULLET POINT
            </span>
            <p className="text-xs text-foreground leading-relaxed">&ldquo;{originalBullet}&rdquo;</p>
          </div>

          {!result && !loading && (
            <Button
              onClick={handleRefine}
              className="w-full text-xs h-9 bg-primary text-primary-foreground hover:bg-primary/90 font-medium"
            >
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
              Analyze & Generate 3 XYZ Variations
            </Button>
          )}

          {loading && (
            <div className="p-8 text-center space-y-2.5">
              <Loader2 className="h-5 w-5 animate-spin mx-auto text-muted-foreground" />
              <p className="text-xs text-muted-foreground font-mono">
                Synthesizing metrics and architectural actions...
              </p>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-md bg-rose-500/10 border border-rose-500/20 text-xs text-rose-500">
              {error}
            </div>
          )}

          {result && (
            <div className="space-y-4">
              {/* Diagnostic Analysis */}
              <div className="p-3 rounded-md bg-muted/60 border border-border text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">Diagnosis: </span>
                {result.analysis}
              </div>

              {/* Suggestions List */}
              <div className="space-y-3">
                {result.suggestions.map((item, idx) => {
                  const meta = typeLabels[item.type] || {
                    label: item.type,
                    badge: "ENHANCED",
                  };
                  const isApplied = appliedIndex === idx;

                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-lg bg-card border border-border space-y-2.5 transition-all hover:border-foreground/30 relative"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-secondary text-foreground font-medium border border-border">
                          {meta.badge}
                        </span>
                        <Button
                          size="sm"
                          onClick={() => handleApply(item.bullet, idx)}
                          disabled={isApplied}
                          className="h-7 px-2.5 text-[11px] font-medium"
                        >
                          {isApplied ? (
                            <>
                              <Check className="mr-1 h-3 w-3 text-emerald-400" />
                              Applied
                            </>
                          ) : (
                            <>
                              Apply
                              <ArrowRight className="ml-1 h-3 w-3" />
                            </>
                          )}
                        </Button>
                      </div>

                      <p className="text-xs text-foreground font-medium leading-relaxed">
                        &ldquo;{item.bullet}&rdquo;
                      </p>

                      {/* XYZ Breakdown pills */}
                      <div className="pt-2 border-t border-border/50 grid grid-cols-3 gap-1.5 text-[10px] font-mono text-muted-foreground">
                        <div className="truncate">
                          <span className="text-foreground font-semibold">X: </span>
                          {item.xyz_breakdown.accomplished}
                        </div>
                        <div className="truncate">
                          <span className="text-emerald-500 font-semibold">Y: </span>
                          {item.xyz_breakdown.measured_by}
                        </div>
                        <div className="truncate">
                          <span className="text-foreground font-semibold">Z: </span>
                          {item.xyz_breakdown.action}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default BulletRefinerModal;
