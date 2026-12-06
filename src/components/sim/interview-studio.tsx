"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

import { InterviewHeader } from "@/components/sim/interview-header";
import type { InterviewData } from "@/components/sim/stream-turn";
import { streamInterviewTurn } from "@/components/sim/stream-turn";
import { TranscriptFeed, type TranscriptTurn } from "@/components/sim/transcript-feed";
import { VoiceControls } from "@/components/sim/voice-controls";
import { WaveformVisualizer } from "@/components/sim/waveform-visualizer";
import { useInterviewVoice } from "@/hooks/use-interview-voice";

export function InterviewStudio({ interviewId }: { interviewId: string }) {
  const router = useRouter();
  const [interview, setInterview] = useState<InterviewData | null>(null);
  const [turns, setTurns] = useState<TranscriptTurn[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [streamingText, setStreamingText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [isConcluding, setIsConcluding] = useState(false);

  const voice = useInterviewVoice();
  const [manualTranscript, setManualTranscript] = useState("");
  const activeTranscript = voice.transcript || manualTranscript;
  const initialSpokenRef = useRef(false);

  const voiceRef = useRef(voice);
  useEffect(() => {
    voiceRef.current = voice;
  }, [voice]);

  useEffect(() => {
    let isMounted = true;
    async function loadInterview() {
      try {
        setLoading(true);
        const res = await fetch(`/api/interviews/${interviewId}`);
        const data = (await res.json()) as { interview?: InterviewData; error?: string };
        if (!res.ok || !data.interview) throw new Error(data.error || "Failed to load interview");

        if (isMounted) {
          setInterview(data.interview);
          setTurns(data.interview.turns || []);
          const lastTurn = data.interview.turns?.[data.interview.turns.length - 1];
          if (lastTurn?.role === "ai" && !initialSpokenRef.current) {
            initialSpokenRef.current = true;
            voiceRef.current.speakAiResponse(lastTurn.content);
          }
        }
      } catch (err) {
        if (isMounted) setError(err instanceof Error ? err.message : "Error loading session");
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    void loadInterview();
    return () => {
      isMounted = false;
      voiceRef.current.cancelSpeech();
    };
  }, [interviewId]);

  const handleSubmitResponse = useCallback(
    async (candidateText: string) => {
      const trimmed = candidateText.trim();
      if (!trimmed || isStreaming) return;

      voice.stopListening();
      voice.cancelSpeech();
      setManualTranscript("");

      const candidateTurn: TranscriptTurn = {
        role: "candidate",
        content: trimmed,
        timestamp: new Date(),
      };
      setTurns((prev) => [...prev, candidateTurn]);
      setIsStreaming(true);
      setStreamingText("");

      try {
        let accumulated = "";
        const finalAnswer = await streamInterviewTurn(interviewId, trimmed, (token) => {
          accumulated += token;
          setStreamingText(accumulated);
        });

        if (finalAnswer) {
          const aiTurn: TranscriptTurn = {
            role: "ai",
            content: finalAnswer,
            timestamp: new Date(),
          };
          setTurns((prev) => [...prev, aiTurn]);
          voice.speakAiResponse(finalAnswer);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Turn transmission failed");
      } finally {
        setIsStreaming(false);
        setStreamingText("");
      }
    },
    [interviewId, isStreaming, voice]
  );

  const handleConclude = async () => {
    try {
      setIsConcluding(true);
      voice.cancelSpeech();
      await fetch(`/api/interviews/${interviewId}`, { method: "PATCH" });
    } finally {
      setIsConcluding(false);
      router.push(`/dashboard/sim/${interviewId}/report`);
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-background text-foreground dark:bg-zinc-950">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-3" />
        <span className="text-sm font-mono text-muted-foreground">Initializing Bar-Raiser Simulation...</span>
      </div>
    );
  }

  if (error && !interview) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center p-6 bg-background dark:bg-zinc-950">
        <AlertCircle className="h-10 w-10 text-rose-500 mb-3" />
        <p className="text-sm text-foreground mb-4">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 text-xs font-mono rounded bg-foreground text-background"
        >
          Retry Session
        </button>
      </div>
    );
  }

  return (
    <div className="h-screen w-full overflow-hidden flex flex-col bg-background text-foreground dark:bg-zinc-950">
      <InterviewHeader
        jobRole={interview?.jobRole || "Staff Technical Engineer"}
        difficulty={interview?.difficulty || "senior"}
        currentTurn={turns.filter((t) => t.role === "candidate").length + 1}
        totalTurns={6}
        isConcluding={isConcluding}
        onConclude={handleConclude}
        startTime={interview?.createdAt}
      />

      <TranscriptFeed turns={turns} streamingText={streamingText} isStreaming={isStreaming} />

      <footer className="shrink-0 p-4 sm:p-6 bg-card/60 backdrop-blur-md border-t border-border/80 space-y-3">
        <WaveformVisualizer isSpeaking={voice.isSpeaking} isListening={voice.isListening} />
        <VoiceControls
          isListening={voice.isListening}
          transcript={activeTranscript}
          onTranscriptChange={setManualTranscript}
          onToggleListening={() => (voice.isListening ? voice.stopListening() : voice.startListening())}
          onSubmit={handleSubmitResponse}
          disabled={isStreaming}
          isSubmitting={isStreaming}
        />
      </footer>
    </div>
  );
}

export default InterviewStudio;
