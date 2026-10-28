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
import { Sparkles, Loader2 } from "lucide-react";
import { apiClient } from "@/shared/lib/api-client";
import { RefinedBulletOutput } from "../validators/bullet.validator";
import { BulletSuggestionCard } from "./bullet-suggestion-card";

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

    const res = await apiClient<{
      analysis?: string;
      suggestions?: RefinedBulletOutput["suggestions"];
      data?: RefinedBulletOutput;
    }>("/api/resumes/refine-bullet", {
      method: "POST",
      body: JSON.stringify({
        originalBullet,
        targetRole,
        contextSkills,
      }),
    });

    setLoading(false);
    if (res.data?.suggestions && res.data?.analysis) {
      setResult({
        analysis: res.data.analysis,
        suggestions: res.data.suggestions,
      });
    } else if (res.data?.data) {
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

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-xl w-full bg-zinc-950 border-l border-zinc-800 p-6 overflow-y-auto text-zinc-100">
        <SheetHeader className="space-y-1.5 pb-4 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded bg-zinc-900 text-zinc-100 border border-zinc-700">
              <Sparkles className="h-4 w-4" />
            </span>
            <SheetTitle className="text-sm font-semibold tracking-tight text-zinc-100">
              Google XYZ Bullet Refiner
            </SheetTitle>
          </div>
          <SheetDescription className="text-xs text-zinc-400">
            Formula: &ldquo;Accomplished [X] as measured by [Y], by doing [Z]&rdquo;
          </SheetDescription>
        </SheetHeader>

        <div className="py-5 space-y-5">
          {/* Original Source */}
          <div className="p-3.5 rounded-lg bg-zinc-900 border border-zinc-800 space-y-1.5">
            <span className="text-[10px] font-mono tracking-wider uppercase text-zinc-400 font-medium">
              CURRENT BULLET POINT
            </span>
            <p className="text-xs text-zinc-200 leading-relaxed">&ldquo;{originalBullet}&rdquo;</p>
          </div>

          {!result && !loading && (
            <Button
              onClick={handleRefine}
              className="w-full text-xs h-9 bg-zinc-100 text-zinc-950 hover:bg-zinc-200 font-medium"
            >
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
              Analyze & Generate 3 XYZ Variations
            </Button>
          )}

          {loading && (
            <div className="p-8 text-center space-y-2.5">
              <Loader2 className="h-5 w-5 animate-spin mx-auto text-zinc-400" />
              <p className="text-xs text-zinc-400 font-mono">
                Synthesizing metrics and architectural actions...
              </p>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-md bg-rose-950/40 border border-rose-900/60 text-xs text-rose-300">
              {error}
            </div>
          )}

          {result && (
            <div className="space-y-4">
              <div className="p-3 rounded-md bg-zinc-900 border border-zinc-800 text-xs text-zinc-300">
                <span className="font-semibold text-zinc-100 font-mono">Diagnosis: </span>
                {result.analysis}
              </div>

              <div className="space-y-3">
                {result.suggestions.map((item, idx) => (
                  <BulletSuggestionCard
                    key={idx}
                    item={item}
                    isApplied={appliedIndex === idx}
                    onApply={() => handleApply(item.bullet, idx)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default BulletRefinerModal;
