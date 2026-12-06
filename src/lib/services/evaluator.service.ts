import { GoogleGenAI } from "@google/genai";
import dns from "node:dns";

import type { StarEvaluationOutput } from "@/lib/validators/evaluator.validator";
import { starEvaluationSchema } from "@/lib/validators/evaluator.validator";

if (typeof dns.setDefaultResultOrder === "function") {
  dns.setDefaultResultOrder("ipv4first");
}

const CANDIDATE_MODELS = [
  "gemini-2.5-flash",
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-2.0-flash",
  "gemini-flash-latest",
  "gemini-2.5-pro",
];

let evalAiClient: GoogleGenAI | null = null;
let cachedEvalModel: string | null = null;

function getEvalGenAIClient(): GoogleGenAI {
  if (!evalAiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not defined");
    }
    evalAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        timeout: 15000,
        retryOptions: { attempts: 1 },
      },
    });
  }
  return evalAiClient;
}

const EVALUATOR_SYSTEM_PROMPT = `You are a Principal Staff Engineer evaluating a technical interview transcript against the STAR framework.
Be concise, calibrated, and metric-focused. Output ONLY valid JSON matching this exact structure:
{
  "overallScore": 78,
  "starRubric": { "situation": 8, "task": 8, "action": 7, "result": 7 },
  "strengths": ["...", "...", "..."],
  "growthAreas": ["...", "...", "..."],
  "annotatedTurns": [{ "turnIndex": 1, "feedback": "1-2 concise sentences.", "impactTag": "strong" }],
  "summary": "Two short paragraphs summarizing technical signal, failure-mode awareness, and hiring recommendation."
}
Rules:
- overallScore: 1-100; starRubric fields: 1-10 (deduct result points if concrete metrics/latency/scale are missing).
- strengths & growthAreas: up to 3 concise items each.
- annotatedTurns: one entry per candidate turn (1-based turnIndex, impactTag is "strong" | "needs_work" | "neutral").`;

function getOrderedModels(): string[] {
  return cachedEvalModel
    ? [cachedEvalModel, ...CANDIDATE_MODELS.filter((m) => m !== cachedEvalModel)]
    : CANDIDATE_MODELS;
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

  const hasCandidateAnswer = turns.some((t) => t.role === "candidate");
  if (!hasCandidateAnswer) {
    return {
      overallScore: 10,
      starRubric: { situation: 1, task: 1, action: 1, result: 1 },
      strengths: ["Initiated mock interview simulation"],
      growthAreas: ["Provide at least one technical response before concluding the interview"],
      annotatedTurns: [],
      summary:
        "The session was concluded before any candidate responses were recorded.\n\nComplete at least 2-3 interview turns so the STAR evaluator can assess technical depth, trade-off reasoning, and measurable outcomes.",
    };
  }

  const transcriptText = turns
    .map((t, idx) => `[Turn ${idx + 1} - ${t.role.toUpperCase()}]: ${t.content}`)
    .join("\n\n");

  const prompt = `Target Role: ${role}\n\nInterview Transcript:\n${transcriptText}`;
  const ai = getEvalGenAIClient();

  let lastError: unknown;
  for (const model of getOrderedModels()) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        config: {
          systemInstruction: EVALUATOR_SYSTEM_PROMPT,
          responseMimeType: "application/json",
          temperature: 0.2,
          maxOutputTokens: 1200,
          ...(model === "gemini-2.5-flash" ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
        },
      });
      if (!response.text) continue;
      const parsed = starEvaluationSchema.parse(JSON.parse(response.text) as unknown);
      cachedEvalModel = model;
      return parsed;
    } catch (err: unknown) {
      lastError = err;
    }
  }

  if (lastError instanceof Error) throw lastError;
  throw new Error("All candidate Gemini models failed to generate evaluation");
}

export const EvaluatorService = {
  evaluateInterviewTranscript,
};

export default EvaluatorService;
