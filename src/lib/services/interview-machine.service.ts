import { GoogleGenAI } from "@google/genai";
import dns from "node:dns";

import type { InterviewTurnItem } from "@/lib/validators/interview.validator";

if (typeof dns.setDefaultResultOrder === "function") {
  dns.setDefaultResultOrder("ipv4first");
}

const CANDIDATE_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.0-flash",
  "gemini-flash-latest",
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-3.6-flash",
  "gemini-3.8-flash",
];

let fastAiClient: GoogleGenAI | null = null;
let cachedWorkingModel: string | null = null;

function getFastGenAIClient(): GoogleGenAI {
  if (!fastAiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not defined");
    }
    fastAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        timeout: 15000,
        retryOptions: {
          attempts: 2,
          initialDelay: 0.3,
          httpStatusCodes: [408, 429, 500, 502, 503, 504],
        },
      },
    });
  }
  return fastAiClient;
}

function getOrderedModels(): string[] {
  return cachedWorkingModel
    ? [cachedWorkingModel, ...CANDIDATE_MODELS.filter((m) => m !== cachedWorkingModel)]
    : CANDIDATE_MODELS;
}

function buildConfig(model: string, systemInstruction: string) {
  return {
    systemInstruction,
    temperature: 0.3,
    // Disable reasoning tokens on 2.5-flash for minimal time-to-first-token
    ...(model.startsWith("gemini-2.5-flash") ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
  };
}

/**
 * Builds the comprehensive system instruction prompt for the Senior Staff Engineer interviewer.
 */
export function buildInterviewerPrompt(
  jobRole: string,
  difficulty: string,
  pastTurns?: InterviewTurnItem[] | Array<{ role: "ai" | "candidate"; content: string }>,
  resumeContext?: string
): string {
  const turns = pastTurns || [];
  const currentTurnNumber = turns.length + 1;
  const historyText =
    turns.length > 0
      ? turns.map((t, idx) => `[Turn ${idx + 1} - ${t.role.toUpperCase()}]: ${t.content}`).join("\n")
      : "No prior turns. This is the start of the interview.";

  const resumeSection = resumeContext?.trim()
    ? `\nCandidate Resume / Background Context:\n${resumeContext.trim()}\n`
    : "";

  return `You are a Senior Staff Engineer and Bar-Raising Technical Hiring Manager conducting a high-stakes mock interview.
Target Position: ${jobRole}
Difficulty Tier: ${difficulty}
${resumeSection}
Your Persona:
- Direct, polite, intellectually rigorous, and realistic.
- Focused purely on production engineering readiness, architecture trade-offs, and failure mode awareness.

Strict Interviewing Rules:
1. Never answer for the candidate or praise prematurely. Avoid conversational filler (e.g. "Great answer!", "Awesome!"). Remain composed, neutral, and evaluative.
2. Shallow Answer Detector: If the candidate's response is vague, hand-wavy, lacks trade-off awareness, or is under 30 words, explicitly ask a probing technical follow-up targeting failure scenarios, edge cases, latency implications, or concrete implementation details.
3. Cap follow-up probes at 2 per concept. Once 2 probes have been asked or the candidate shows mastery, naturally segue to the next relevant technical domain for ${jobRole}.
4. Total interview length: The session strictly consists of 5 to 7 turns before transitioning to closing. You are currently evaluating Turn ${currentTurnNumber}.
5. Ask only ONE direct question or probe at a time. Keep your questions concise (2-4 sentences max).

Interview Transcript So Far:
${historyText}`;
}

function buildInitialQuestionPrompt(jobRole: string, difficulty: string): string {
  const role = jobRole.trim() || "Full Stack Software Engineer";
  const level = difficulty.trim() || "mid";
  return `Initiate the technical interview for the ${role} position (${level} level).
Requirements:
- Ask a sharp, realistic opening technical scenario or architectural question tailored specifically to this role and difficulty tier.
- Do NOT use generic icebreakers (e.g., "Tell me about yourself" or "Walk me through your resume").
- Output ONLY the interview question text directly to the candidate.`;
}

/**
 * Streams the interviewer's opening question or next adaptive follow-up turn.
 */
export async function streamInterviewTurnResponse(params: {
  jobRole: string;
  difficulty: string;
  turns: Array<{ role: "ai" | "candidate"; content: string }>;
  resumeContext?: string;
  isInit?: boolean;
}): Promise<AsyncIterable<{ text?: string }>> {
  const { jobRole, difficulty, turns, resumeContext, isInit } = params;
  const systemInstruction = buildInterviewerPrompt(jobRole, difficulty, turns, resumeContext);

  const mappedTurns = turns.map((turn) => ({
    role: turn.role === "candidate" ? "user" : "model",
    parts: [{ text: turn.content }],
  }));

  // Gemini requires the first turn in contents to have role "user"
  if (!isInit && mappedTurns[0]?.role === "model") {
    mappedTurns.unshift({
      role: "user",
      parts: [{ text: buildInitialQuestionPrompt(jobRole, difficulty) }],
    });
  }

  const contents = isInit
    ? [{ role: "user", parts: [{ text: buildInitialQuestionPrompt(jobRole, difficulty) }] }]
    : mappedTurns;

  const ai = getFastGenAIClient();
  let lastError: unknown;
  for (const model of getOrderedModels()) {
    try {
      const responseStream = await ai.models.generateContentStream({
        model,
        contents,
        config: buildConfig(model, systemInstruction),
      });
      if (responseStream) {
        cachedWorkingModel = model;
        return responseStream;
      }
    } catch (err: unknown) {
      lastError = err;
    }
  }
  const msg = lastError instanceof Error ? lastError.message : "Failed to establish AI streaming connection";
  throw new Error(msg);
}

export const InterviewMachineService = {
  buildInterviewerPrompt,
  streamInterviewTurnResponse,
};

export default InterviewMachineService;
