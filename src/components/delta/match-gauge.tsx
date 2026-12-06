"use client";

import React from "react";

export interface MatchGaugeProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  subtext?: string;
}

export function MatchGauge({
  score,
  size = 140,
  strokeWidth = 10,
  label = "ATS Vector Match",
  subtext,
}: MatchGaugeProps) {
  const clampedScore = Math.max(0, Math.min(100, Math.round(score)));

  // Color coding: Emerald (>=75%), Amber (50–74%), Rose (<50%)
  const getColorConfig = (val: number) => {
    if (val >= 75) {
      return {
        stroke: "stroke-emerald-500",
        text: "text-emerald-500 dark:text-emerald-400",
        badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
        status: "High Match",
      };
    }
    if (val >= 50) {
      return {
        stroke: "stroke-amber-500",
        text: "text-amber-500 dark:text-amber-400",
        badge: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
        status: "Moderate Gap",
      };
    }
    return {
      stroke: "stroke-rose-500",
      text: "text-rose-500 dark:text-rose-400",
      badge: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
      status: "Critical Gap",
    };
  };

  const config = getColorConfig(clampedScore);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center p-5 rounded-lg bg-card border border-border space-y-3 shadow-xs">
      <div
        className="relative flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
            className="stroke-muted fill-none"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className={`fill-none transition-all duration-700 ease-out ${config.stroke}`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className={`text-3xl font-bold font-mono tracking-tight ${config.text}`}>
            {clampedScore}%
          </span>
          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
            Match Index
          </span>
        </div>
      </div>

      <div className="text-center space-y-1">
        <div className="flex items-center justify-center gap-1.5">
          <span className="text-xs font-semibold text-foreground tracking-tight">{label}</span>
          <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${config.badge}`}>
            {config.status}
          </span>
        </div>
        {subtext && (
          <p className="text-[11px] text-muted-foreground max-w-[200px] leading-relaxed">
            {subtext}
          </p>
        )}
      </div>
    </div>
  );
}

export default MatchGauge;

