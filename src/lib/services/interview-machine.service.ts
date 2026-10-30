import type { GoogleGenAI } from "@google/genai";
import dns from "node:dns";

import { getGenAIClient } from "@/lib/services/embedding.service";
import type { InterviewTurnItem } from "@/lib/validators/interview.validator";

if (typeof dns.setDefaultResultOrder === "function") {
  dns.setDefaultResultOrder("ipv4first");
}

const CANDIDATE_MODELS = [
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-3.5-flash",
  "gemini-3.5-flash-lite",
];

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
      : "All candidate Gemini models failed to generate interview content"
  );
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

/**
 * Generates an opening technical question tailored to the target role and difficulty.
 */
export async function getInitialInterviewQuestion(
  jobRole: string,
  difficulty: string
): Promise<string> {
  const role = jobRole.trim() || "Full Stack Software Engineer";
  const level = difficulty.trim() || "mid";
  const systemInstruction = buildInterviewerPrompt(role, level);

  const prompt = `Initiate the technical interview for the ${role} position (${level} level).
Requirements:
- Ask a sharp, realistic opening technical scenario or architectural question tailored specifically to this role and difficulty tier.
- Do NOT use generic icebreakers (e.g., "Tell me about yourself" or "Walk me through your resume").
- Output ONLY the interview question text directly to the candidate.`;

  const ai = getGenAIClient();
  const response = await generateWithFallback(ai, {
    model: CANDIDATE_MODELS[0],
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    config: {
      systemInstruction,
      temperature: 0.3,
    },
  });

  const question = response.text?.trim();
  if (!question) {
    throw new Error("Gemini returned an empty response for initial interview question");
  }

  return question;
}

/**
 * Generates the interviewer's next response or probing follow-up based on candidate answer.
 */
export async function processInterviewTurn(
  jobRole: string,
  difficulty: string,
  pastTurns: InterviewTurnItem[],
  candidateResponse: string,
  resumeContext?: string
): Promise<string> {
  const systemInstruction = buildInterviewerPrompt(
    jobRole,
    difficulty,
    pastTurns,
    resumeContext
  );

  const prompt = `Candidate Response: "${candidateResponse}"

Evaluate this response according to your rules (including the Shallow Answer Detector) and provide your next response or probing question.`;

  const ai = getGenAIClient();
  const response = await generateWithFallback(ai, {
    model: CANDIDATE_MODELS[0],
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    config: {
      systemInstruction,
      temperature: 0.3,
    },
  });

  const nextTurn = response.text?.trim();
  if (!nextTurn) {
    throw new Error("Gemini returned an empty response for interview turn");
  }

  return nextTurn;
}

export const InterviewMachineService = {
  buildInterviewerPrompt,
  getInitialInterviewQuestion,
  processInterviewTurn,
};

export default InterviewMachineService;
