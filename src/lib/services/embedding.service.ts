import { GoogleGenAI } from "@google/genai";
import dns from "node:dns";

// Force IPv4 first to avoid IPv6 connection timeouts on Node undici fetch
if (typeof dns.setDefaultResultOrder === "function") {
  dns.setDefaultResultOrder("ipv4first");
}

const CANDIDATE_MODELS = [
  "text-embedding-004",
  "gemini-embedding-001",
  "gemini-embedding-2",
];
const MAX_TOKENS = 8000;
const CHARS_PER_TOKEN = 4;

function getApiKey(): string {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not defined");
  }
  return apiKey;
}

let aiClient: GoogleGenAI | null = null;

/**
 * Initializes and returns the cached Google GenAI singleton client.
 */
export function getGenAIClient(): GoogleGenAI {
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: getApiKey(),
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
  return aiClient;
}

/**
 * Truncates text to fit within token bounds (~4 chars per token heuristic),
 * preserving natural word boundaries where possible.
 *
 * @param text - Text to truncate
 * @param maxTokens - Maximum allowed token count (default 8,000)
 * @returns Truncated string bounded to max tokens
 */
export function truncateToTokenLimit(text: string, maxTokens: number = MAX_TOKENS): string {
  const charLimit = maxTokens * CHARS_PER_TOKEN;
  if (text.length <= charLimit) {
    return text;
  }
  const slice = text.slice(0, charLimit);
  const lastSpace = slice.lastIndexOf(" ");
  return lastSpace > charLimit * 0.8 ? slice.slice(0, lastSpace) : slice;
}

/**
 * Generates a dense vector embedding using Google text-embedding-004.
 * Enforces text truncation (max 8,000 tokens) and error recovery with retry backoff.
 *
 * @param text - Raw text to vectorize
 * @returns Array of floating point numbers representing the vector embedding
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error("Input text for embedding generation cannot be empty");
  }

  const sanitizedText = truncateToTokenLimit(trimmed, MAX_TOKENS);
  const client = getGenAIClient();

  let lastError: unknown;

  for (const model of CANDIDATE_MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await client.models.embedContent({
          model,
          contents: sanitizedText,
          config: {
            outputDimensionality: 768,
          },
        });

        const vector =
          response.embeddings?.[0]?.values ??
          (response as unknown as { embedding?: { values?: number[] } }).embedding?.values;

        if (vector && vector.length > 0) {
          return vector;
        }
      } catch (err: unknown) {
        lastError = err;
        // If model not found (404), break attempt loop immediately and try next candidate model
        const errMsg = err instanceof Error ? err.message : String(err);
        if (errMsg.includes("not found") || errMsg.includes("404")) {
          break;
        }
        if (attempt < 2) {
          await new Promise((resolve) => setTimeout(resolve, 500));
        }
      }
    }
  }

  const message = lastError instanceof Error ? lastError.message : "Embedding generation failed";
  throw new Error(`[EmbeddingService] ${message}`);
}

export const EmbeddingService = {
  generateEmbedding,
  truncateToTokenLimit,
  getGenAIClient,
};

export default EmbeddingService;

