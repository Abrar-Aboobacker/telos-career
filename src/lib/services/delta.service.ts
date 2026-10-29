import type { GoogleGenAI } from "@google/genai";
import dns from "node:dns";

import { getGenAIClient } from "@/lib/services/embedding.service";
import type {
  GapAnalysisOutput} from "@/lib/validators/delta.validator";
import {
  gapAnalysisSchema,
} from "@/lib/validators/delta.validator";

if (typeof dns.setDefaultResultOrder === "function") {
  dns.setDefaultResultOrder("ipv4first");
}

const CANDIDATE_MODELS = [
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-3.5-flash",
  "gemini-3.5-flash-lite",
];

const DELTA_SYSTEM_PROMPT = `You are a principal engineer and bar-raising technical interviewer evaluating candidate competency for high-stakes engineering positions.
Analyze the provided candidate resume text against the target job description to perform deep semantic competency extraction and skill gap analysis.

Rules:
1. matchedSkills: Extract canonical technical skills, frameworks, languages, or tools present in BOTH the resume and the job description.
2. missingSkills: Extract technical competencies required or strongly favored by the job description that are NOT demonstrated in the resume.
3. Skill Stratification:
   - 'baseline': Standard industry table-stakes fundamentals (e.g., Git, basic REST APIs, HTML/CSS, basic SQL, unit testing).
   - 'differentiator': Advanced architectural topics and leverage competencies (e.g., caching, queuing, horizontal scaling, vector search, concurrency, distributed storage, sharding).
4. For each missing skill:
   - skill: Canonical technology or architectural concept name.
   - tier: Must be 'baseline' or 'differentiator'.
   - whyCrucial: Architectural necessity explaining why this skill matters for production systems.
   - miniProject: A concise, hands-on, high-signal deliverable that practically proves mastery.
   - interviewPitch: An exact 2-sentence script demonstrating production trade-off awareness, metrics, and engineering judgment in technical interviews.
5. Response MUST be valid JSON conforming to the requested schema.`;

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
      : "All candidate Gemini models failed to generate gap analysis"
  );
}

/**
 * Performs competency extraction and gap analysis between resume text and job description.
 * Categorizes missing skills into 'baseline' vs 'differentiator' with mini-projects and interview pitches.
 *
 * @param resumeText - Raw parsed text of candidate resume
 * @param jobDescriptionText - Target job description requirements
 * @returns Validated gap analysis containing matched and stratified missing skills
 */
export async function analyzeSkillGaps(
  resumeText: string,
  jobDescriptionText: string
): Promise<GapAnalysisOutput> {
  const trimmedResume = resumeText.trim();
  const trimmedJd = jobDescriptionText.trim();

  if (!trimmedResume) {
    throw new Error("Resume text cannot be empty for skill gap analysis");
  }
  if (!trimmedJd) {
    throw new Error(
      "Job description text cannot be empty for skill gap analysis"
    );
  }

  const ai = getGenAIClient();

  const response = await generateWithFallback(ai, {
    model: CANDIDATE_MODELS[0],
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `Analyze competency matches and skill gaps between the candidate resume and target job description:\n\nCANDIDATE RESUME:\n${trimmedResume}\n\nTARGET JOB DESCRIPTION:\n${trimmedJd}`,
          },
        ],
      },
    ],
    config: {
      systemInstruction: DELTA_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      temperature: 0.2,
    },
  });

  const responseText = response.text;
  if (!responseText) {
    throw new Error("Gemini returned an empty response for skill gap analysis");
  }

  const rawJson = JSON.parse(responseText) as Record<string, unknown>;
  if (Array.isArray(rawJson.matchedSkills)) {
    rawJson.matchedSkills = rawJson.matchedSkills
      .map((item: unknown) => {
        if (typeof item === "string") return item;
        if (item && typeof item === "object") {
          const record = item as Record<string, unknown>;
          const val = record.skill ?? record.name ?? "";
          return typeof val === "string" ? val : "";
        }
        return String(item);
      })
      .filter(Boolean);
  }

  return gapAnalysisSchema.parse(rawJson);
}

export const DeltaService = {
  analyzeSkillGaps,
};

export default DeltaService;

