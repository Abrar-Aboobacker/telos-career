import type { TranscriptTurn } from "@/components/sim/transcript-feed";

export interface InterviewData {
  _id: string;
  jobRole: string;
  difficulty?: string;
  status: "active" | "completed";
  turns: TranscriptTurn[];
  createdAt: string;
}

export async function streamInterviewTurn(
  interviewId: string,
  candidateResponse: string,
  onChunk: (token: string) => void
): Promise<string> {
  const res = await fetch(`/api/interviews/${interviewId}/turn`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ candidateResponse }),
  });

  if (!res.ok || !res.body) {
    throw new Error("Failed to stream AI response");
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let accumulated = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split("\n\n");
    for (const line of lines) {
      if (line.startsWith("data: ")) {
        const dataStr = line.slice(6).trim();
        if (dataStr === "[DONE]") break;
        try {
          const parsed = JSON.parse(dataStr) as { text?: string };
          if (parsed.text) {
            accumulated += parsed.text;
            onChunk(parsed.text);
          }
        } catch {
          // Ignore partial SSE chunk
        }
      }
    }
  }

  return accumulated.trim();
}

