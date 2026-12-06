"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

import { InterviewHeader } from "@/components/sim/interview-header";
import type { InterviewData } from "@/components/sim/stream-turn";
import { streamInitialQuestion, streamInterviewTurn } from "@/components/sim/stream-turn";
import { TranscriptFeed, type TranscriptTurn } from "@/components/sim/transcript-feed";
import { VoiceControls } from "@/components/sim/voice-controls";
import { WaveformVisualizer } from "@/components/sim/waveform-visualizer";
import { useInterviewVoice } from "@/hooks/use-interview-voice";
import { apiClient } from "@/shared/lib/api-client";
import { extractSpeakableSentences } from "@/shared/lib/voice-utils";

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
  useEffect(() => { voiceRef.current = voice; }, [voice]);

  const runAiStream = useCallback(
    async (startStream: (onChunk: (token: string) => void) => Promise<string>) => {
      setIsStreaming(true);
      setStreamingText("");
      let accumulated = "";
      let speechBuffer = "";

      try {
        const finalAnswer = await startStream((token) => {
          accumulated += token;
          speechBuffer += token;
          setStreamingText(accumulated);

          const { sentences, remainder } = extractSpeakableSentences(speechBuffer);
          speechBuffer = remainder;
          for (const sentence of sentences) {
            voiceRef.current.enqueueSpeech(sentence);
          }
        });

        if (speechBuffer.trim()) {
          voiceRef.current.enqueueSpeech(speechBuffer.trim());
        }

        if (finalAnswer) {
          setTurns((prev) => [...prev, { role: "ai", content: finalAnswer, timestamp: new Date() }]);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Turn transmission failed");
      } finally {
        setIsStreaming(false);
        setStreamingText("");
      }
    },
    []
  );

  useEffect(() => {
    let isMounted = true;
    async function loadInterview() {
      try {
        setLoading(true);
        const res = await apiClient<{ interview?: InterviewData }>(`/api/interviews/${interviewId}`);
        if (res.error || !res.data?.interview) {
          throw new Error(res.error || "Failed to load interview");
        }
        if (!isMounted) return;

        const loadedInterview = res.data.interview;
        const loadedTurns = loadedInterview.turns || [];
        setInterview(loadedInterview);
        setTurns(loadedTurns);
        setLoading(false);

        if (loadedTurns.length === 0 && loadedInterview.status === "active" && !initialSpokenRef.current) {
          initialSpokenRef.current = true;
          void runAiStream((onChunk) => streamInitialQuestion(interviewId, onChunk));
        } else {
          const lastTurn = loadedTurns[loadedTurns.length - 1];
          if (lastTurn?.role === "ai" && !initialSpokenRef.current) {
            initialSpokenRef.current = true;
            voiceRef.current.speakAiResponse(lastTurn.content);
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : "Error loading session");
          setLoading(false);
        }
      }
    }
    void loadInterview();
    return () => {
      isMounted = false;
      voiceRef.current.cancelSpeech();
    };
  }, [interviewId, runAiStream]);

  const handleSubmitResponse = useCallback(
    async (candidateText: string) => {
      const trimmed = candidateText.trim();
      if (!trimmed || isStreaming) return;

      voice.stopListening();
      voice.cancelSpeech();
      setManualTranscript("");
      setTurns((prev) => [...prev, { role: "candidate", content: trimmed, timestamp: new Date() }]);

      await runAiStream((onChunk) => streamInterviewTurn(interviewId, trimmed, onChunk));
    },
    [interviewId, isStreaming, runAiStream, voice]
  );

  const handleConclude = async () => {
    try {
      setIsConcluding(true);
      voice.cancelSpeech();
      await apiClient(`/api/interviews/${interviewId}`, { method: "PATCH" });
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
      {error && (
        <div className="mx-auto mb-2 px-3 py-1.5 rounded border border-rose-500/30 bg-rose-500/10 text-rose-500 text-xs font-mono">
          {error}
        </div>
      )}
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
