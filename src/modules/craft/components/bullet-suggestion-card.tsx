"use client";

import React from "react";
import { ArrowRight,Check } from "lucide-react";

import { Button } from "@/shared/components/ui/button";

import type { SuggestionItem } from "../validators/bullet.validator";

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
    <div className="p-4 rounded-lg bg-card border border-border space-y-2.5 transition-all hover:border-foreground/30 shadow-xs">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground font-medium border border-border uppercase tracking-wider">
          {meta.badge}
        </span>
        <Button
          size="sm"
          onClick={onApply}
          disabled={isApplied}
          className="h-7 px-2.5 text-[11px] font-medium bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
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

      <p className="text-xs text-foreground font-medium leading-relaxed">
        &ldquo;{item.bullet}&rdquo;
      </p>

      {/* XYZ Breakdown pills */}
      <div className="pt-2 border-t border-border grid grid-cols-1 md:grid-cols-3 gap-2 text-[10px] font-mono text-muted-foreground">
        <div className="truncate bg-muted/40 p-1.5 rounded border border-border">
          <span className="text-foreground font-semibold">[X] Accomplished: </span>
          {item.xyz_breakdown.accomplished}
        </div>
        <div className="truncate bg-muted/40 p-1.5 rounded border border-border">
          <span className="text-foreground font-semibold">[Y] Measured By: </span>
          <span className="text-foreground">{item.xyz_breakdown.measured_by}</span>
        </div>
        <div className="truncate bg-muted/40 p-1.5 rounded border border-border">
          <span className="text-foreground font-semibold">[Z] Action: </span>
          {item.xyz_breakdown.action}
        </div>
      </div>
    </div>
  );
}
