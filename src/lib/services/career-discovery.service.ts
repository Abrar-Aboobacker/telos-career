import { getGenAIClient } from "@/lib/services/embedding.service";
import type {
  CareerQuizAnswers,
  CareerRecommendation,
} from "@/modules/onboarding/validators/onboarding.validator";
import { careerRecommendationSchema } from "@/modules/onboarding/validators/onboarding.validator";

const CANDIDATE_MODELS = [
  "gemini-2.5-flash",
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-3.5-flash",
  "gemini-3.5-flash-lite",
];

const DISCOVERY_SYSTEM_PROMPT = `You are a Principal Technical Career Counselor and Tech Bootcamp Director specializing in evaluating student aptitude and matching beginners to high-placement software engineering career tracks.

Analyze the student's 5 diagnostic responses:
1. Work Affinity (visual vs backend vs data/AI vs infra vs security)
2. Problem-Solving Style (immediate feedback vs algorithmic logic vs statistical patterns vs vulnerability breaking)
3. Technical Baseline (absolute beginner vs basics vs CS graduate)
4. Weekly Commitment (part-time vs intensive)
5. Career Objective (rapid job placement vs freelance vs startup)

Identify the single highest-fit modern career role and 2 viable alternative roles.
Output strictly JSON conforming to:
{
  "primaryRole": "e.g. Full-Stack Web & AI Developer",
  "matchScore": 92,
  "rationale": "Clear 2-sentence explanation of why this matches their affinity and problem-solving style with high market hiring velocity.",
  "coreSkills": ["TypeScript", "Next.js", "Node.js", "PostgreSQL", "Gemini API"],
  "startingFocus": "Week 1 foundational focus for their baseline",
  "alternativeRoles": [
    { "role": "Backend Cloud Engineer", "matchScore": 84 },
    { "role": "Data Systems Engineer", "matchScore": 76 }
  ]
}`;

export async function evaluateCareerDiscovery(
  answers: CareerQuizAnswers
): Promise<CareerRecommendation> {
  const ai = getGenAIClient();
  const prompt = `Candidate Diagnostic Responses:
Q1 (Work Affinity): ${answers.q1}
Q2 (Problem-Solving Style): ${answers.q2}
Q3 (Technical Baseline): ${answers.q3}
Q4 (Weekly Commitment): ${answers.q4}
Q5 (Career Goal): ${answers.q5}

Recommend the ideal software engineering career track adhering to the required JSON schema.`;

  for (const model of CANDIDATE_MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction: DISCOVERY_SYSTEM_PROMPT,
          responseMimeType: "application/json",
          temperature: 0.2,
        },
      });

      const responseText = response.text?.trim();
      if (!responseText) continue;

      const parsed = JSON.parse(responseText) as unknown;
      const validation = careerRecommendationSchema.safeParse(parsed);
      if (validation.success) {
        return validation.data;
      }
    } catch {
      continue;
    }
  }

  // Deterministic fallback if external model fails
  return {
    primaryRole: "Full-Stack Web & AI Developer",
    matchScore: 92,
    rationale:
      "Your problem-solving preferences and interest in modern applications align strongly with full-stack software development, combining responsive client architecture with intelligent backend APIs.",
    coreSkills: ["TypeScript", "Next.js", "Tailwind CSS", "Node.js", "MongoDB", "AI APIs"],
    startingFocus: "TypeScript fundamentals, DOM reactivity, and building structured REST APIs",
    alternativeRoles: [
      { role: "Backend Systems Engineer", matchScore: 85 },
      { role: "Cloud DevOps Engineer", matchScore: 78 },
    ],
  };
}
