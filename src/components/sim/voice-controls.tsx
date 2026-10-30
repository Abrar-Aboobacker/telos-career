"use client";

import React, { useEffect, useRef } from "react";
import { CornerDownLeft, Mic, MicOff, Send } from "lucide-react";

import { Button } from "@/shared/components/ui/button";

export interface VoiceControlsProps {
  isListening: boolean;
  transcript: string;
  onTranscriptChange: (value: string) => void;
  onToggleListening: () => void;
  onSubmit: (response: string) => void;
  disabled?: boolean;
  isSubmitting?: boolean;
}

export function VoiceControls({
  isListening,
  transcript,
  onTranscriptChange,
  onToggleListening,
  onSubmit,
  disabled = false,
  isSubmitting = false,
}: VoiceControlsProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = () => {
    const trimmed = transcript.trim();
    if (!trimmed || disabled || isSubmitting) return;
    onSubmit(trimmed);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      const isInput =
        activeEl?.tagName === "INPUT" ||
        activeEl?.tagName === "TEXTAREA" ||
        (activeEl as HTMLElement | null)?.isContentEditable;

      if (e.code === "Space" && !isInput && !disabled && !isSubmitting) {
        e.preventDefault();
        onToggleListening();
      }

      if (e.key === "Enter" && !e.shiftKey && isInput && activeEl === textareaRef.current) {
        e.preventDefault();
        handleSubmit();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  return (
    <div className="w-full max-w-3xl mx-auto p-3 rounded-xl border border-border bg-card/90 backdrop-blur-md shadow-2xl space-y-3">
      <div className="relative">
        <textarea
          ref={textareaRef}
          value={transcript}
          onChange={(e) => onTranscriptChange(e.target.value)}
          placeholder={
            isListening
              ? "Listening to your response in real-time... (speak now)"
              : "Type or use speech to craft your response. Press Space to talk, Enter to submit."
          }
          rows={3}
          disabled={disabled || isSubmitting}
          className="w-full resize-none rounded-lg border border-border bg-background/80 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-ring font-sans disabled:opacity-50"
        />
        {transcript && (
          <span className="absolute bottom-2.5 right-3 text-[10px] font-mono text-muted-foreground/80 pointer-events-none">
            {transcript.trim().split(/\s+/).filter(Boolean).length} words
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 pt-1 border-t border-border/40">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onToggleListening}
            disabled={disabled || isSubmitting}
            className={`transition-all font-mono text-xs flex items-center gap-2 h-9 px-3 ${
              isListening
                ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-500 dark:text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.3)] animate-pulse"
                : "bg-muted/40 border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {isListening ? (
              <>
                <Mic className="h-3.5 w-3.5 text-emerald-500 animate-bounce" />
                <span>Recording</span>
              </>
            ) : (
              <>
                <MicOff className="h-3.5 w-3.5" />
                <span>Microphone</span>
              </>
            )}
          </Button>

          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono text-muted-foreground/70">
            <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border text-[10px]">Space</kbd>
            <span>to talk</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono text-muted-foreground/70 mr-1">
            <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border text-[10px]">Enter</kbd>
            <CornerDownLeft className="h-3 w-3 inline" />
          </span>

          <Button
            type="button"
            size="sm"
            onClick={handleSubmit}
            disabled={!transcript.trim() || disabled || isSubmitting}
            className="h-9 px-4 text-xs font-mono font-medium flex items-center gap-1.5 bg-foreground text-background hover:bg-foreground/90 disabled:opacity-40 transition-colors"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{isSubmitting ? "Submitting..." : "Submit Answer"}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default VoiceControls;
