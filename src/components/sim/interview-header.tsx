"use client";

import React, { useEffect, useState } from "react";
import { Clock, Flag, Loader2, Sparkles } from "lucide-react";

import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";

export interface InterviewHeaderProps {
  jobRole: string;
  difficulty?: string;
  currentTurn: number;
  totalTurns?: number;
  isConcluding?: boolean;
  onConclude: () => void;
  startTime?: Date | string | number;
}

export function InterviewHeader({
  jobRole,
  difficulty = "senior",
  currentTurn,
  totalTurns = 6,
  isConcluding = false,
  onConclude,
  startTime,
}: InterviewHeaderProps) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    const startMs = startTime ? new Date(startTime).getTime() : Date.now();

    const updateTimer = () => {
      const now = Date.now();
      const diffSec = Math.max(0, Math.floor((now - startMs) / 1000));
      setElapsedSeconds(diffSec);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [startTime]);

  const formatTimer = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const getDifficultyBadge = (level: string) => {
    const l = level.toLowerCase();
    if (l === "entry") {
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
    }
    if (l === "mid") {
      return "border-cyan-500/30 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400";
    }
    return "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400";
  };

  return (
    <header className="w-full h-16 border-b border-border/80 bg-card/60 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-muted/60 text-foreground shrink-0">
          <Sparkles className="h-4 w-4" />
        </div>
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-semibold text-foreground truncate tracking-tight">
              {jobRole}
            </h1>
            <Badge
              variant="outline"
              className={`text-[10px] uppercase font-mono px-1.5 py-0 ${getDifficultyBadge(
                difficulty
              )}`}
            >
              {difficulty}
            </Badge>
          </div>
          <span className="text-[11px] font-mono text-muted-foreground/80">
            TelosSim Technical Bar-Raiser
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4 sm:gap-6">
        <div className="flex items-center gap-3 text-xs font-mono">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-muted/40 border border-border/60 text-muted-foreground">
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground/60">Turn</span>
            <span className="font-semibold text-foreground">
              {Math.min(currentTurn, totalTurns)} of {totalTurns}
            </span>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-muted/40 border border-border/60 text-foreground">
            <Clock className="h-3.5 w-3.5 text-muted-foreground" />
            <span>{formatTimer(elapsedSeconds)}</span>
          </div>
        </div>

        <Button
          type="button"
          size="sm"
          onClick={onConclude}
          disabled={isConcluding}
          className="h-8 px-3 text-xs font-mono font-medium bg-rose-600 hover:bg-rose-700 text-white dark:bg-rose-600 dark:hover:bg-rose-500 shadow-sm transition-colors flex items-center gap-1.5"
        >
          {isConcluding ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Flag className="h-3.5 w-3.5" />
          )}
          <span>{isConcluding ? "Concluding..." : "Conclude Interview"}</span>
        </Button>
      </div>
    </header>
  );
}

export default InterviewHeader;

