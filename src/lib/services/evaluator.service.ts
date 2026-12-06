import type { GoogleGenAI } from "@google/genai";
import dns from "node:dns";

import { getGenAIClient } from "@/lib/services/embedding.service";
import type { StarEvaluationOutput } from "@/lib/validators/evaluator.validator";
import { starEvaluationSchema } from "@/lib/validators/evaluator.validator";

if (typeof dns.setDefaultResultOrder === "function") {
  dns.setDefaultResultOrder("ipv4first");
}

const CANDIDATE_MODELS = [
  "gemini-2.5-pro",
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-3.5-flash",
  "gemini-3.5-flash-lite",
];

const EVALUATOR_SYSTEM_PROMPT = `You are a calibrated Principal Staff Engineer and Senior Bar Raiser evaluating a candidate's technical interview transcript.
Assess the conversation rigorously against the STAR framework (Situation, Task, Action, Result) for the target role.

Evaluation Rules:
1. overallScore (1–100): Aggregated rigorous score representing production readiness.
2. starRubric:
   - situation (1–10): Clarity of problem context and architecture constraints.
   - task (1–10): Clear ownership and definition of engineering challenges.
   - action (1–10): Depth of technical actions taken (protocols, concurrency, data structures, trade-offs).
   - result (1–10): Concrete outcomes. Deduct points heavily if answers lack metrics, latency figures (p99/p95), throughput (QPS), memory savings, or scale numbers.
3. strengths: Top 3 sharp observations demonstrating engineering maturity.
4. growthAreas: Top 3 targeted, actionable recommendations to reach the bar.
5. annotatedTurns: Array evaluating each candidate response turn:
   - turnIndex: 1-based index corresponding to candidate turns.
   - feedback: Specific 1-2 sentence evaluation of that answer.
   - impactTag: Must be 'strong' | 'needs_work' | 'neutral'.
6. summary: Exactly 2-paragraph executive overview summarizing the candidate's technical signal, failure-mode awareness, and final hiring recommendation rationale.
7. Output MUST be valid JSON conforming to the requested schema.`;

async function generateWithFallback(
  ai: GoogleGenAI,
  params: Parameters<typeof ai.models.generateContent>[0]
) {
  let lastError: unknown;
  for (const model of CANDIDATE_MODELS) {
    try {
      const response = await ai.models.generateContent({
        ...params,
        model,
      });
      if (response.text) {
        return response;
      }
    } catch (err: unknown) {
      lastError = err;
    }
  }
  if (lastError instanceof Error) {
    throw lastError;
  }
  throw new Error(
    typeof lastError === "string"
      ? lastError
      : "All candidate Gemini models failed to generate evaluation"
  );
}

/**
 * Evaluates an interview transcript against the STAR telemetry framework using Gemini.
 */
export async function evaluateInterviewTranscript(
  turns: Array<{ role: string; content: string }>,
  jobRole: string
): Promise<StarEvaluationOutput> {
  const role = jobRole.trim() || "Full Stack Software Engineer";
  if (!turns || turns.length === 0) {
    throw new Error("Interview transcript cannot be empty for evaluation");
  }

  const transcriptText = turns
    .map((t, idx) => `[Turn ${idx + 1} - ${t.role.toUpperCase()}]: ${t.content}`)
    .join("\n\n");

  const prompt = `Target Role: ${role}

Interview Transcript:
${transcriptText}

Evaluate this interview according to the Staff Bar Raiser STAR criteria and produce JSON conforming to the schema.`;

  const ai = getGenAIClient();
  const response = await generateWithFallback(ai, {
    model: CANDIDATE_MODELS[0],
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    config: {
      systemInstruction: EVALUATOR_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      temperature: 0.2,
    },
  });

  const responseText = response.text;
  if (!responseText) {
    throw new Error("Gemini returned an empty response for interview evaluation");
  }

  const rawJson = JSON.parse(responseText) as unknown;
  return starEvaluationSchema.parse(rawJson);
}

export const EvaluatorService = {
  evaluateInterviewTranscript,
};

export default EvaluatorService;

