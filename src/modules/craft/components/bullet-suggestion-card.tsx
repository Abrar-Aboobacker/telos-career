"use client";

import React from "react";
import { Button } from "@/shared/components/ui/button";
import { Check, ArrowRight } from "lucide-react";
import { SuggestionItem } from "../validators/bullet.validator";

interface BulletSuggestionCardProps {
  item: SuggestionItem;
  isApplied: boolean;
  onApply: () => void;
}

const TYPE_CONFIG: Record<string, { label: string; badge: string }> = {
  metric_driven: {
    label: "Metric Driven",
    badge: "QUANTIFIED BENCHMARK",
  },
  technical_leadership: {
    label: "Technical Leadership",
    badge: "OWNERSHIP & STANDARDS",
  },
  architecture_scale: {
    label: "Architecture & Scale",
    badge: "DISTRIBUTED SYSTEM",
  },
};

export function BulletSuggestionCard({
  item,
  isApplied,
  onApply,
}: BulletSuggestionCardProps) {
  const meta = TYPE_CONFIG[item.type] || {
    label: item.type,
    badge: "ENHANCED",
  };

  return (
    <div className="p-4 rounded-lg bg-zinc-900 border border-zinc-800 space-y-2.5 transition-all hover:border-zinc-700">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 font-medium border border-zinc-700 uppercase tracking-wider">
          {meta.badge}
        </span>
        <Button
          size="sm"
          onClick={onApply}
          disabled={isApplied}
          className="h-7 px-2.5 text-[11px] font-medium bg-zinc-100 text-zinc-900 hover:bg-zinc-200 disabled:opacity-50"
        >
          {isApplied ? (
            <>
              <Check className="mr-1 h-3 w-3 text-emerald-500" />
              Applied
            </>
          ) : (
            <>
              Apply to Resume
              <ArrowRight className="ml-1 h-3 w-3" />
            </>
          )}
        </Button>
      </div>

      <p className="text-xs text-zinc-100 font-medium leading-relaxed">
        &ldquo;{item.bullet}&rdquo;
      </p>

      {/* XYZ Breakdown pills */}
      <div className="pt-2 border-t border-zinc-800/80 grid grid-cols-1 md:grid-cols-3 gap-2 text-[10px] font-mono text-zinc-400">
        <div className="truncate bg-zinc-950/60 p-1.5 rounded border border-zinc-800/50">
          <span className="text-zinc-200 font-semibold">[X] Accomplished: </span>
          {item.xyz_breakdown.accomplished}
        </div>
        <div className="truncate bg-zinc-950/60 p-1.5 rounded border border-zinc-800/50">
          <span className="text-zinc-200 font-semibold">[Y] Measured By: </span>
          <span className="text-zinc-300">{item.xyz_breakdown.measured_by}</span>
        </div>
        <div className="truncate bg-zinc-950/60 p-1.5 rounded border border-zinc-800/50">
          <span className="text-zinc-200 font-semibold">[Z] Action: </span>
          {item.xyz_breakdown.action}
        </div>
      </div>
    </div>
  );
}
