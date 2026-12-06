import mongoose from "mongoose";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";

import { enforceRateLimit } from "@/lib/middleware/rate-limit";
import { getGenAIClient } from "@/lib/services/embedding.service";
import { buildInterviewerPrompt } from "@/lib/services/interview-machine.service";
import connectDB from "@/shared/database/db";
import { verifyAccessToken } from "@/shared/lib/tokens";
import MockInterview from "@/shared/models/interview.model";

const turnBodySchema = z.object({
  candidateResponse: z.string().trim().min(1, "Candidate response cannot be empty"),
});

const CANDIDATE_MODELS = [
  "gemini-2.5-flash",
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-3.5-flash",
  "gemini-3.5-flash-lite",
];

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(req: NextRequest, context: RouteContext) {
  try {
    const accessToken = req.cookies.get("accessToken")?.value;
    if (!accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = await verifyAccessToken(accessToken);
    if (!payload?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rateLimitError = enforceRateLimit(req, payload.userId);
    if (rateLimitError) return rateLimitError;

    const { id } = await context.params;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid interview ID" }, { status: 400 });
    }

    const body = (await req.json()) as unknown;
    const validation = turnBodySchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0]?.message || "Invalid payload" },
        { status: 400 }
      );
    }
    const { candidateResponse } = validation.data;

    await connectDB();
    const interview = await MockInterview.findOne({
      _id: id,
      userId: payload.userId,
      status: "active",
    });

    if (!interview) {
      return NextResponse.json(
        { error: "Active interview not found or unauthorized" },
        { status: 404 }
      );
    }

    const candidateTurn = {
      role: "candidate" as const,
      content: candidateResponse,
      timestamp: new Date(),
    };
    interview.turns.push(candidateTurn);
    await interview.save();

    const systemInstruction = buildInterviewerPrompt(
      interview.jobRole,
      "senior",
      interview.turns
    );

    const contents = [
      ...interview.turns.map((turn) => ({
        role: turn.role === "candidate" ? "user" : "model",
        parts: [{ text: turn.content }],
      })),
    ];

    const ai = getGenAIClient();
    let responseStream: AsyncIterable<{ text?: string }> | null = null;

    for (const model of CANDIDATE_MODELS) {
      try {
        responseStream = await ai.models.generateContentStream({
          model,
          contents,
          config: {
            systemInstruction,
            temperature: 0.3,
          },
        });
        if (responseStream) break;
      } catch {
        continue;
      }
    }

    if (!responseStream) {
      return NextResponse.json(
        { error: "Failed to establish AI streaming connection" },
        { status: 500 }
      );
    }

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        let accumulatedAiResponse = "";

        try {
          for await (const chunk of responseStream) {
            const token = chunk.text || "";
            if (token) {
              accumulatedAiResponse += token;
              const sseData = `data: ${JSON.stringify({ text: token })}\n\n`;
              controller.enqueue(encoder.encode(sseData));
            }
          }

          if (accumulatedAiResponse.trim()) {
            await MockInterview.findByIdAndUpdate(id, {
              $push: {
                turns: {
                  role: "ai",
                  content: accumulatedAiResponse.trim(),
                  timestamp: new Date(),
                },
              },
            });
          }

          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        } catch (streamErr) {
          const errMsg = streamErr instanceof Error ? streamErr.message : "Stream error";
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ error: errMsg })}\n\n`)
          );
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
