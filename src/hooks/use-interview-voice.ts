"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import type {
  SpeechRecognitionErrorLike,
  SpeechRecognitionEventLike,
  SpeechRecognitionInstanceLike,
} from "@/shared/lib/voice-utils";
import {
  extractRecognitionTranscript,
  getPreferredEnglishVoice,
  getSpeechRecognitionConstructor,
} from "@/shared/lib/voice-utils";

export interface UseInterviewVoiceReturn {
  isListening: boolean;
  isSpeaking: boolean;
  transcript: string;
  startListening: () => void;
  stopListening: () => void;
  speakAiResponse: (text: string, onEnd?: () => void) => void;
  enqueueSpeech: (text: string, onEnd?: () => void) => void;
  cancelSpeech: () => void;
  isVoiceSupported: boolean;
}

const SILENCE_TIMEOUT_MS = 150_000; // 2.5 minutes idle timeout before auto-stop
const emptySubscribe = () => () => {};

function checkVoiceSupport(): boolean {
  const hasRec = Boolean(getSpeechRecognitionConstructor());
  const hasSynth = typeof window !== "undefined" && "speechSynthesis" in window;
  return hasRec && hasSynth;
}

export function useInterviewVoice(): UseInterviewVoiceReturn {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState("");

  const isVoiceSupported = useSyncExternalStore(
    emptySubscribe,
    checkVoiceSupport,
    () => false
  );

  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const keepListeningRef = useRef(false);
  const committedTextRef = useRef("");
  const sessionFinalRef = useRef("");

  const cancelSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const stopListening = useCallback(() => {
    keepListeningRef.current = false;
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch { /* no-op */ }
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(() => {
    cancelSpeech();
    committedTextRef.current = "";
    sessionFinalRef.current = "";
    setTranscript("");

    const Ctor = getSpeechRecognitionConstructor();
    if (!Ctor) return;

    keepListeningRef.current = false;
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch { /* no-op */ }
    }

    const recognition = new Ctor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    const resetIdleTimer = () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = setTimeout(stopListening, SILENCE_TIMEOUT_MS);
    };

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      const { finalText, interimText } = extractRecognitionTranscript(event.results);
      sessionFinalRef.current = finalText;
      const combined = [committedTextRef.current, finalText, interimText].filter(Boolean).join(" ").trim();
      setTranscript(combined);
      resetIdleTimer();
    };

    recognition.onerror = (event: SpeechRecognitionErrorLike) => {
      // Browser fires "no-speech" after ~8s of silence; keep alive until idle timer expires
      if (event.error === "no-speech" || event.error === "aborted") return;
      stopListening();
    };

    recognition.onend = () => {
      if (sessionFinalRef.current) {
        committedTextRef.current = [committedTextRef.current, sessionFinalRef.current]
          .filter(Boolean)
          .join(" ")
          .trim();
        sessionFinalRef.current = "";
      }
      if (keepListeningRef.current) {
        try {
          recognition.start();
          return;
        } catch {
          keepListeningRef.current = false;
        }
      }
      setIsListening(false);
    };
    recognitionRef.current = recognition;

    try {
      keepListeningRef.current = true;
      recognition.start();
      setIsListening(true);
      resetIdleTimer();
    } catch {
      keepListeningRef.current = false;
      setIsListening(false);
    }
  }, [cancelSpeech, stopListening]);

  const enqueueSpeech = useCallback((text: string, onEnd?: () => void) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || !text.trim()) {
      onEnd?.();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text.trim());
    utterance.pitch = 1.0;
    utterance.rate = 1.08;
    const voice = getPreferredEnglishVoice();
    if (voice) utterance.voice = voice;

    const handleDone = () => {
      if (!window.speechSynthesis.speaking && !window.speechSynthesis.pending) setIsSpeaking(false);
      onEnd?.();
    };
    utterance.onend = handleDone;
    utterance.onerror = handleDone;

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }, []);

  const speakAiResponse = useCallback(
    (text: string, onEnd?: () => void) => { cancelSpeech(); enqueueSpeech(text, onEnd); },
    [cancelSpeech, enqueueSpeech]
  );

  useEffect(() => {
    return () => {
      keepListeningRef.current = false;
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch { /* no-op */ }
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  return useMemo(
    () => ({
      isListening, isSpeaking, transcript, startListening, stopListening,
      speakAiResponse, enqueueSpeech, cancelSpeech, isVoiceSupported,
    }),
    [
      isListening, isSpeaking, transcript, startListening, stopListening,
      speakAiResponse, enqueueSpeech, cancelSpeech, isVoiceSupported,
    ]
  );
}

export default useInterviewVoice;
