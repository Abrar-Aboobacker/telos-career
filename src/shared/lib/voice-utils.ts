export interface SpeechRecognitionEventLike extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

export interface SpeechRecognitionErrorLike extends Event {
  error: string;
}

export interface SpeechRecognitionInstanceLike extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

export type SpeechRecognitionConstructor = new () => SpeechRecognitionInstanceLike;

export function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export function getPreferredEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  const naturalEn = voices.find(
    (v) =>
      v.lang.startsWith("en") &&
      (v.name.includes("Natural") ||
        v.name.includes("Google") ||
        v.name.includes("Samantha") ||
        v.name.includes("Daniel"))
  );
  if (naturalEn) return naturalEn;

  return (
    voices.find((v) => v.lang === "en-US" || v.lang === "en-GB") ||
    voices.find((v) => v.lang.startsWith("en")) ||
    null
  );
}

/**
 * Extracts complete speakable sentences from a streaming buffer so TTS can
 * begin speaking before the full AI response finishes streaming.
 */
export function extractSpeakableSentences(buffer: string): {
  sentences: string[];
  remainder: string;
} {
  const sentences: string[] = [];
  let remaining = buffer;

  const boundaryRegex = /([.!?](?:\s+)|(?:\n+))/;
  while (remaining.length >= 15) {
    const match = boundaryRegex.exec(remaining);
    if (!match || match.index === undefined) break;

    const endIdx = match.index + match[0].length;
    const candidate = remaining.slice(0, endIdx).trim();
    if (candidate.length < 15) {
      // Wait for more text before splitting tiny fragments like "1." or "e.g."
      const nextSlice = remaining.slice(endIdx);
      const nextMatch = boundaryRegex.exec(nextSlice);
      if (!nextMatch || nextMatch.index === undefined) break;
      const combinedEnd = endIdx + nextMatch.index + nextMatch[0].length;
      sentences.push(remaining.slice(0, combinedEnd).trim());
      remaining = remaining.slice(combinedEnd);
      continue;
    }

    sentences.push(candidate);
    remaining = remaining.slice(endIdx);
  }

  return { sentences, remainder: remaining };
}

/**
 * Extracts finalized and interim transcript strings from a Web Speech result list.
 */
export function extractRecognitionTranscript(results: SpeechRecognitionResultList): {
  finalText: string;
  interimText: string;
} {
  let finalText = "";
  let interimText = "";
  for (let i = 0; i < results.length; i++) {
    const res = results[i];
    if (res?.isFinal) finalText += res[0]?.transcript || "";
    else if (res) interimText += res[0]?.transcript || "";
  }
  return { finalText: finalText.trim(), interimText: interimText.trim() };
}

