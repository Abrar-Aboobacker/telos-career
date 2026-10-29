import { GoogleGenAI } from "@google/genai";
import dns from "node:dns";

import type {
  BulletInput,
  RefinedBulletOutput} from "@/modules/craft/validators/bullet.validator";
import {
  refinedBulletOutputSchema,
} from "@/modules/craft/validators/bullet.validator";
import type { ParsedResume} from "@/modules/craft/validators/resume.validator";
import {parsedResumeSchema } from "@/modules/craft/validators/resume.validator";

// Prevent IPv6 connection timeouts on Node undici fetch
if (typeof dns.setDefaultResultOrder === "function") {
  dns.setDefaultResultOrder("ipv4first");
}

const CANDIDATE_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-3.6-flash",
  "gemini-3.8-flash",
  "gemini-flash-latest",
];

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not defined");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 30000,
      retryOptions: {
        attempts: 3,
        initialDelay: 0.5,
        httpStatusCodes: [408, 429, 500, 502, 503, 504],
      },
    },
  });
}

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
  throw new Error("All candidate Gemini models failed to generate content");
}

const RESUME_PARSER_SYSTEM_PROMPT = `You are a deterministic, zero-hallucination ATS resume parser.
Extract information strictly and verbatim from the provided raw resume text.
Rules:
1. Do NOT hallucinate metrics, dates, companies, degrees, or contact information.
2. If a field or detail is not present in the text, leave it as an empty string ("") or empty array ([]).
3. Extract:
   - personalInfo: name, email, phone, linkedin, github, summary.
   - skills: list of all technical/professional skills mentioned.
   - categorizedSkills: organize skills into languages, frameworks, and developerTools.
   - experience: list of { company, role, duration, bullets: string[] }. Keep bullets faithful to source text.
   - projects: list of { name, description, bullets: string[], link?: string }.
   - education: list of { institution, degree, year }.
4. Output MUST be valid JSON adhering strictly to the required schema.`;

const BULLET_REFINER_SYSTEM_PROMPT = `You are an elite ATS resume bullet point engineer specializing in high-impact software engineering roles.
Your task is to refine weak, passive resume bullet points into Google XYZ formula masterpieces:
Formula: "Accomplished [X] as measured by [Y], by doing [Z]"

Rules:
1. Analysis: Provide a 1-sentence diagnostic explaining why the original bullet is weak (e.g. passive phrasing, missing quantified outcomes, vague responsibility).
2. Generate exactly 3 refined suggestions:
   - "metric_driven": Focuses on quantifiable performance or throughput gains (e.g., latency, cost, time saved).
   - "technical_leadership": Focuses on ownership, standard-setting, cross-team alignment, or architectural stewardship.
   - "architecture_scale": Focuses on scalability, resilience, caching, asynchronous workers, or cloud design patterns.
3. For each suggestion, provide:
   - "bullet": Complete polished bullet string starting with a strong past-tense action verb.
   - "xyz_breakdown": { "accomplished": "X", "measured_by": "Y", "action": "Z" }.
4. Never invent ridiculous or impossible numbers (e.g., "1000% faster"). Use credible, industry-standard metrics and placeholders (e.g., "reducing query latency by ~35%", "cutting API round-trips by 40%", "saving 6+ dev hours weekly").
5. Output format must be strict JSON:
{
  "analysis": "1-sentence diagnostic",
  "suggestions": [
    { "type": "metric_driven", "bullet": "...", "xyz_breakdown": { "accomplished": "...", "measured_by": "...", "action": "..." } },
    { "type": "technical_leadership", "bullet": "...", "xyz_breakdown": { "accomplished": "...", "measured_by": "...", "action": "..." } },
    { "type": "architecture_scale", "bullet": "...", "xyz_breakdown": { "accomplished": "...", "measured_by": "...", "action": "..." } }
  ]
}`;

export async function parseResumeToJSON(rawText: string): Promise<ParsedResume> {
  const ai = getGeminiClient();

  const response = await generateWithFallback(ai, {
    model: CANDIDATE_MODELS[0],
    contents: [
      {
        role: "user",
        parts: [{ text: `Parse the following resume into JSON:\n\n${rawText}` }],
      },
    ],
    config: {
      systemInstruction: RESUME_PARSER_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      temperature: 0.1,
    },
  });

  const responseText = response.text;
  if (!responseText) {
    throw new Error("Gemini returned an empty response");
  }

  const parsedJson = JSON.parse(responseText) as unknown;
  const validated = parsedResumeSchema.parse(parsedJson);

  if ((!validated.skills || validated.skills.length === 0) && validated.categorizedSkills) {
    const combined = [
      ...validated.categorizedSkills.languages,
      ...validated.categorizedSkills.frameworks,
      ...validated.categorizedSkills.developerTools,
    ];
    validated.skills = Array.from(new Set(combined));
  }

  return validated;
}

export async function refineBulletWithXYZ(input: BulletInput): Promise<RefinedBulletOutput> {
  const ai = getGeminiClient();

  const skillsContext =
    input.contextSkills && input.contextSkills.length > 0
      ? `Relevant candidate skills to incorporate naturally where appropriate: ${input.contextSkills.join(", ")}.`
      : "";

  const userPrompt = `Target Role: ${input.targetRole}
Original Bullet: "${input.originalBullet}"
${skillsContext}

Please analyze and generate 3 refined Google XYZ formula variants adhering to the JSON schema.`;

  const response = await generateWithFallback(ai, {
    model: CANDIDATE_MODELS[0],
    contents: [
      {
        role: "user",
        parts: [{ text: userPrompt }],
      },
    ],
    config: {
      systemInstruction: BULLET_REFINER_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      temperature: 0.3,
    },
  });

  const responseText = response.text;
  if (!responseText) {
    throw new Error("Gemini returned an empty response for bullet refinement");
  }

  const parsedJson = JSON.parse(responseText) as Record<string, unknown>;
  if (parsedJson?.suggestions && !Array.isArray(parsedJson.suggestions)) {
    parsedJson.suggestions = Object.entries(
      parsedJson.suggestions as Record<string, Record<string, unknown>>
    ).map(([key, val]) => ({
      type: typeof val?.type === "string" ? val.type : key,
      bullet: typeof val?.bullet === "string" ? val.bullet : "",
      xyz_breakdown: (typeof val?.xyz_breakdown === "object" && val?.xyz_breakdown !== null
        ? val.xyz_breakdown
        : {
            accomplished: "",
            measured_by: "",
            action: "",
          }),
    }));
  }

  return refinedBulletOutputSchema.parse(parsedJson);
}
