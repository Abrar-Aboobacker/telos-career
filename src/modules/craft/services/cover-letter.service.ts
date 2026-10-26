import { GoogleGenAI } from "@google/genai";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not defined");
  }
  return new GoogleGenAI({ apiKey });
}

const COVER_LETTER_SYSTEM_PROMPT = `You are a world-class executive career coach and tech hiring consultant.
Your objective is to craft an exceptional, punchy, 3-paragraph software engineering cover letter.

Strict Structure Rules (3 Paragraphs Only):
1. Paragraph 1 (Hook & Core Achievement):
   - Open directly with high-impact past technical achievements relevant to the target role.
   - FORBIDDEN: Clichés such as "I am writing to express my enthusiastic interest in...", "Please accept my application...", or "I am excited to apply...".
   - Instead, lead immediately with proven engineering ownership and real technical problem-solving.
2. Paragraph 2 (Strategic Alignment with Company Stack):
   - Directly analyze the target company's engineering challenges and requirements from their Job Description.
   - Map specific skills and tools from the candidate's resume/experience to the company's tech stack.
   - Show deep understanding of their product/architecture goals.
3. Paragraph 3 (Clear Call to Action):
   - Proactive closing inviting technical discussion or architecture deep-dive. Professional, confident, and succinct.

Style Constraints:
- Tone: Highly competent, senior, crisp, zero fluff.
- Output: Clean text formatted in 3 cohesive paragraphs separated by double newlines.`;

export async function generateCoverLetter(
  resumeData: Record<string, unknown> | undefined,
  jobDescription: string,
  companyName: string
): Promise<string> {
  const ai = getGeminiClient();

  const resumeContext = resumeData
    ? `Candidate Resume Data:\n${JSON.stringify(resumeData, null, 2)}`
    : "No structured resume provided. Generate based on software engineering best practices for the role.";

  const userPrompt = `Company Name: ${companyName}
Target Job Description:
${jobDescription}

${resumeContext}

Generate the 3-paragraph cover letter following all instructions.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: [
      {
        role: "user",
        parts: [{ text: userPrompt }],
      },
    ],
    config: {
      systemInstruction: COVER_LETTER_SYSTEM_PROMPT,
      temperature: 0.3,
    },
  });

  const letter = response.text?.trim();
  if (!letter) {
    throw new Error("Gemini returned an empty cover letter response");
  }

  return letter;
}
