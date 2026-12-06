"use client";

import React, { useEffect, useRef } from "react";
import { Bot, User } from "lucide-react";

export interface TranscriptTurn {
  role: "ai" | "candidate";
  content: string;
  timestamp?: Date | string;
}

export interface TranscriptFeedProps {
  turns: TranscriptTurn[];
  streamingText?: string;
  isStreaming?: boolean;
}

export function TranscriptFeed({
  turns,
  streamingText = "",
  isStreaming = false,
}: TranscriptFeedProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [turns, streamingText]);

  const formatTurnTime = (ts?: Date | string) => {
    if (!ts) return "";
    const date = new Date(ts);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-5 scroll-smooth">
      <div className="max-w-3xl mx-auto space-y-5">
        {turns.map((turn, index) => {
          const isAi = turn.role === "ai";

          return (
            <div
              key={index}
              className={`flex gap-3 sm:gap-4 p-4 rounded-xl border transition-all ${
                isAi
                  ? "bg-card/70 border-border/80 text-foreground shadow-sm"
                  : "bg-muted/40 border-border/60 text-foreground/90 ml-6 sm:ml-12"
              }`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                  isAi
                    ? "bg-zinc-800 border-zinc-700 text-zinc-100 dark:bg-zinc-900 dark:border-zinc-800"
                    : "bg-emerald-950/40 border-emerald-800/50 text-emerald-400"
                }`}
              >
                {isAi ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
              </div>

              <div className="flex-1 space-y-1.5 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold tracking-tight text-foreground">
                      {isAi ? "Senior Staff Architect" : "Candidate (You)"}
                    </span>
                    <span
                      className={`text-[9px] uppercase font-mono px-1.5 py-0.5 rounded border ${
                        isAi
                          ? "bg-foreground/5 text-muted-foreground border-border"
                          : "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                      }`}
                    >
                      {isAi ? "Interviewer" : "Candidate"}
                    </span>
                  </div>

                  {turn.timestamp && (
                    <span className="text-[10px] font-mono text-muted-foreground/60 shrink-0">
                      {formatTurnTime(turn.timestamp)}
                    </span>
                  )}
                </div>

                <div className="text-sm leading-relaxed text-foreground/90 whitespace-pre-wrap font-sans">
                  {turn.content}
                </div>
              </div>
            </div>
          );
        })}

        {(isStreaming || Boolean(streamingText)) && (
          <div className="flex gap-3 sm:gap-4 p-4 rounded-xl border bg-card/90 border-border shadow-md animate-in fade-in-50">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border bg-zinc-800 border-zinc-700 text-zinc-100">
              <Bot className="h-4 w-4 animate-pulse" />
            </div>

            <div className="flex-1 space-y-1.5 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold tracking-tight text-foreground">
                  Senior Staff Architect
                </span>
                <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 rounded border bg-foreground/5 text-muted-foreground border-border animate-pulse">
                  Streaming...
                </span>
              </div>

              <div className="text-sm leading-relaxed text-foreground whitespace-pre-wrap font-sans">
                {streamingText}
                <span className="inline-block w-2 h-4 ml-1 bg-foreground animate-pulse align-middle" />
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} className="h-1" />
      </div>
    </div>
  );
}

export default TranscriptFeed;

