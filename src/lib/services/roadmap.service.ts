import type { GoogleGenAI } from "@google/genai";
import dns from "node:dns";

import { getGenAIClient } from "@/lib/services/embedding.service";
import type { MissingSkillItem } from "@/lib/validators/delta.validator";
import type {
  RoadmapOutput} from "@/lib/validators/roadmap.validator";
import {
  roadmapOutputSchema,
} from "@/lib/validators/roadmap.validator";

if (typeof dns.setDefaultResultOrder === "function") {
  dns.setDefaultResultOrder("ipv4first");
}

const CANDIDATE_MODELS = [
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-3.5-flash",
  "gemini-3.5-flash-lite",
];

const ROADMAP_SYSTEM_PROMPT = `You are an elite Principal Systems Architect and Technical Career Bar-Raiser.
Synthesize the candidate's missing competencies into an intense, production-grade 4-week progression tailored to their target role.

Weekly Milestones (Strictly 4 Weeks):
- Week 1: Core Prerequisites & Architecture Foundation
- Week 2: Deep Implementation of Primary Differentiator
- Week 3: Integration, Testing & Edge-Case Hardening
- Week 4: Benchmark, Metrics & Interview Pitch Rehearsal

Rules:
1. Deliverables MUST be tangible production engineering artifacts (e.g. "Build an in-memory Redis token cache with TTL rotation", "Implement Kafka event bus with dead-letter queue and idempotency keys"), NEVER vague goals like "Learn Redis" or "Read docs".
2. keyConcepts: 3 to 5 precise technical terms, protocols, metrics, or algorithms per sprint.
3. estimatedHours: Realistic engineering hours (between 10 and 20 hours).
4. Output strictly adheres to JSON with root property "weeklySprints" containing exactly 4 items (weeks 1 to 4):
{
  "weeklySprints": [
    {
      "week": 1,
      "focus": "...",
      "deliverable": "...",
      "keyConcepts": ["..."],
      "estimatedHours": 15
    }
  ]
}`;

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
      : "All candidate Gemini models failed to generate learning roadmap"
  );
}

/**
 * Organizes missing technical competencies into a structured 4-week progression:
 * Week 1: Core Prerequisites & Architecture Foundation
 * Week 2: Deep Implementation of Primary Differentiator
 * Week 3: Integration, Testing & Edge-Case Hardening
 * Week 4: Benchmark, Metrics & Interview Pitch Rehearsal
 *
 * @param missingSkills - Identified missing technical skills
 * @param targetRole - Target engineering job role
 * @returns Validated 4-week learning roadmap
 */
export async function generateLearningRoadmap(
  missingSkills: MissingSkillItem[] | Array<Record<string, unknown>>,
  targetRole: string
): Promise<RoadmapOutput> {
  const role = targetRole.trim();
  if (!role) {
    throw new Error("Target role is required for roadmap generation");
  }

  const ai = getGenAIClient();
  const skillsContext =
    missingSkills && missingSkills.length > 0
      ? JSON.stringify(missingSkills, null, 2)
      : "Standard modern industry stack requirements";

  const userPrompt = `Target Role: ${role}

Identified Skill Gaps & Differentiators:
${skillsContext}

Generate a comprehensive 4-week learning roadmap following the progression rules.`;

  const response = await generateWithFallback(ai, {
    model: CANDIDATE_MODELS[0],
    contents: [
      {
        role: "user",
        parts: [{ text: userPrompt }],
      },
    ],
    config: {
      systemInstruction: ROADMAP_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      temperature: 0.2,
    },
  });

  const responseText = response.text;
  if (!responseText) {
    throw new Error("Gemini returned an empty response for roadmap generation");
  }

  const rawJson = JSON.parse(responseText) as Record<string, unknown>;
  let payload: unknown = rawJson;
  if (Array.isArray(rawJson)) {
    payload = { weeklySprints: rawJson };
  } else if (rawJson && typeof rawJson === "object" && !rawJson.weeklySprints) {
    const arrayKey = Object.keys(rawJson).find((k) => Array.isArray(rawJson[k]));
    if (arrayKey) {
      payload = { weeklySprints: rawJson[arrayKey] };
    }
  }

  return roadmapOutputSchema.parse(payload);
}

export const RoadmapService = {
  generateLearningRoadmap,
};

export default RoadmapService;

