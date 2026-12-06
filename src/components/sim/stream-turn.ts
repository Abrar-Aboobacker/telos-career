import type { TranscriptTurn } from "@/components/sim/transcript-feed";

export interface InterviewData {
  _id: string;
  jobRole: string;
  difficulty?: string;
  status: "active" | "completed";
  turns: TranscriptTurn[];
  createdAt: string;
}

async function fetchStreamWithRefresh(
  interviewId: string,
  payload: { candidateResponse?: string; init?: boolean }
): Promise<Response> {
  const url = `/api/interviews/${interviewId}/turn`;
  const init: RequestInit = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  };

  let res = await fetch(url, init);
  if (res.status === 401) {
    const refreshRes = await fetch("/api/auth/refresh", { method: "POST" });
    if (refreshRes.ok) {
      res = await fetch(url, init);
    } else if (typeof window !== "undefined") {
      window.location.href = `/login?from=${encodeURIComponent(window.location.pathname)}`;
    }
  }
  return res;
}

async function consumeSseStream(
  interviewId: string,
  payload: { candidateResponse?: string; init?: boolean },
  onChunk: (token: string) => void
): Promise<string> {
  const res = await fetchStreamWithRefresh(interviewId, payload);

  if (!res.ok || !res.body) {
    let errMsg = `Failed to stream AI response (${res.status})`;
    try {
      const errJson = (await res.json()) as { error?: string };
      if (errJson?.error) errMsg = errJson.error;
    } catch {
      // Non-JSON error body
    }
    throw new Error(errMsg);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let accumulated = "";
  let sseBuffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    sseBuffer += decoder.decode(value, { stream: true });

    const frames = sseBuffer.split("\n\n");
    sseBuffer = frames.pop() ?? "";

    for (const frame of frames) {
      const line = frame.trim();
      if (!line.startsWith("data: ")) continue;
      const dataStr = line.slice(6).trim();
      if (dataStr === "[DONE]") return accumulated.trim();

      try {
        const parsed = JSON.parse(dataStr) as { text?: string; error?: string };
        if (parsed.error) throw new Error(parsed.error);
        if (parsed.text) {
          accumulated += parsed.text;
          onChunk(parsed.text);
        }
      } catch (err) {
        if (err instanceof Error && !(err instanceof SyntaxError)) throw err;
      }
    }
  }

  return accumulated.trim();
}

export function streamInitialQuestion(
  interviewId: string,
  onChunk: (token: string) => void
): Promise<string> {
  return consumeSseStream(interviewId, { init: true }, onChunk);
}

export function streamInterviewTurn(
  interviewId: string,
  candidateResponse: string,
  onChunk: (token: string) => void
): Promise<string> {
  return consumeSseStream(interviewId, { candidateResponse }, onChunk);
}
