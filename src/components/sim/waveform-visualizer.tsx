"use client";

import React from "react";

export interface WaveformVisualizerProps {
  isSpeaking?: boolean;
  isListening?: boolean;
  barCount?: number;
  className?: string;
}

const BAR_VARIANTS = [
  { activeHeight: "h-6", delay: "delay-75", duration: "duration-300" },
  { activeHeight: "h-9", delay: "delay-150", duration: "duration-500" },
  { activeHeight: "h-4", delay: "delay-100", duration: "duration-200" },
  { activeHeight: "h-10", delay: "delay-200", duration: "duration-400" },
  { activeHeight: "h-7", delay: "delay-75", duration: "duration-350" },
  { activeHeight: "h-5", delay: "delay-150", duration: "duration-250" },
  { activeHeight: "h-8", delay: "delay-300", duration: "duration-450" },
];

export function WaveformVisualizer({
  isSpeaking = false,
  isListening = false,
  barCount = 7,
  className = "",
}: WaveformVisualizerProps) {
  const isActive = isSpeaking || isListening;
  const count = Math.min(Math.max(barCount, 5), 7);
  const bars = BAR_VARIANTS.slice(0, count);

  const getBarColor = () => {
    if (isListening) {
      return "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]";
    }
    if (isSpeaking) {
      return "bg-foreground shadow-[0_0_8px_rgba(255,255,255,0.2)]";
    }
    return "bg-zinc-700 dark:bg-zinc-700";
  };

  const getStatusLabel = () => {
    if (isListening) return "Listening...";
    if (isSpeaking) return "AI Speaking...";
    return "Idle";
  };

  return (
    <div className={`flex flex-col items-center justify-center gap-2 ${className}`}>
      <div className="flex items-center justify-center gap-1.5 h-12 px-4 py-2">
        {bars.map((bar, idx) => (
          <span
            key={idx}
            className={`w-[3px] rounded-full transition-all ease-in-out ${getBarColor()} ${
              isActive
                ? `${bar.activeHeight} ${bar.delay} ${bar.duration} animate-pulse`
                : "h-[2px]"
            }`}
          />
        ))}
      </div>
      <span className="text-[10px] font-mono tracking-wider uppercase text-muted-foreground/80">
        {getStatusLabel()}
      </span>
    </div>
  );
}

export default WaveformVisualizer;

