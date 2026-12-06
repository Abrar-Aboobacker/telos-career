"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import type {
  SpeechRecognitionEventLike,
  SpeechRecognitionInstanceLike,
} from "@/shared/lib/voice-utils";
import {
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
  cancelSpeech: () => void;
  isVoiceSupported: boolean;
}

const SILENCE_TIMEOUT_MS = 2500;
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

  const cancelSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const stopListening = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // no-op
      }
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(() => {
    cancelSpeech();
    setTranscript("");

    const Ctor = getSpeechRecognitionConstructor();
    if (!Ctor) return;

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // no-op
      }
    }

    const recognition = new Ctor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let finalStr = "";
      let interimStr = "";

      for (let i = 0; i < event.results.length; i++) {
        const res = event.results[i];
        if (res?.isFinal) {
          finalStr += res[0]?.transcript || "";
        } else if (res) {
          interimStr += res[0]?.transcript || "";
        }
      }

      const combined = (finalStr + (interimStr ? ` ${interimStr}` : "")).trim();
      setTranscript(combined);

      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = setTimeout(stopListening, SILENCE_TIMEOUT_MS);
    };

    recognition.onerror = () => stopListening();
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;

    try {
      recognition.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
    }
  }, [cancelSpeech, stopListening]);

  const speakAiResponse = useCallback(
    (text: string, onEnd?: () => void) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window) || !text.trim()) {
        onEnd?.();
        return;
      }
      cancelSpeech();

      const utterance = new SpeechSynthesisUtterance(text.trim());
      utterance.pitch = 1.0;
      utterance.rate = 1.05;

      const voice = getPreferredEnglishVoice();
      if (voice) utterance.voice = voice;

      utterance.onend = () => {
        setIsSpeaking(false);
        onEnd?.();
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        onEnd?.();
      };

      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    },
    [cancelSpeech]
  );

  useEffect(() => {
    return () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // no-op
        }
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return useMemo(
    () => ({
      isListening,
      isSpeaking,
      transcript,
      startListening,
      stopListening,
      speakAiResponse,
      cancelSpeech,
      isVoiceSupported,
    }),
    [
      isListening,
      isSpeaking,
      transcript,
      startListening,
      stopListening,
      speakAiResponse,
      cancelSpeech,
      isVoiceSupported,
    ]
  );
}

export default useInterviewVoice;
