import mongoose from "mongoose";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";

import { enforceRateLimit } from "@/lib/middleware/rate-limit";
import { streamInterviewTurnResponse } from "@/lib/services/interview-machine.service";
import connectDB from "@/shared/database/db";
import { verifyAccessToken } from "@/shared/lib/tokens";
import MockInterview from "@/shared/models/interview.model";

const turnBodySchema = z
  .object({
    candidateResponse: z.string().trim().min(1, "Candidate response cannot be empty").optional(),
    init: z.boolean().optional(),
  })
  .refine((d) => Boolean(d.init || d.candidateResponse), {
    message: "Candidate response cannot be empty",
  });

interface RouteContext {
  params: Promise<{ id: string }>;
}

const SSE_HEADERS = {
  "Content-Type": "text/event-stream; charset=utf-8",
  "Cache-Control": "no-cache, no-transform",
  Connection: "keep-alive",
};

function singleChunkSseResponse(text: string): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text })}\n\n`));
      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      controller.close();
    },
  });
  return new Response(stream, { headers: SSE_HEADERS });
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
    const { candidateResponse, init } = validation.data;

    await connectDB();
    const interview = await MockInterview.findOne({
      _id: id,
      userId: payload.userId,
      status: "active",
    })
      .select("jobRole difficulty turns feedbackSummary")
      .lean();

    if (!interview) {
      return NextResponse.json(
        { error: "Active interview not found or unauthorized" },
        { status: 404 }
      );
    }

    if (init && interview.turns.length > 0) {
      return singleChunkSseResponse(interview.turns[0].content);
    }

    const candidateTurn = candidateResponse
      ? { role: "candidate" as const, content: candidateResponse, timestamp: new Date() }
      : null;

    // Persist candidate turn in parallel with opening the Gemini stream
    const saveCandidatePromise = candidateTurn
      ? MockInterview.updateOne({ _id: id }, { $push: { turns: candidateTurn } }).exec()
      : null;

    const turnsForPrompt = candidateTurn
      ? [...interview.turns, candidateTurn]
      : interview.turns;

    const responseStream = await streamInterviewTurnResponse({
      jobRole: interview.jobRole,
      difficulty: interview.difficulty || "senior",
      turns: turnsForPrompt,
      resumeContext: interview.feedbackSummary,
      isInit: Boolean(init),
    });

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        let accumulatedAiResponse = "";
        try {
          for await (const chunk of responseStream) {
            const token = chunk.text || "";
            if (token) {
              accumulatedAiResponse += token;
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: token })}\n\n`));
            }
          }

          if (saveCandidatePromise) {
            await saveCandidatePromise;
          }
          if (accumulatedAiResponse.trim()) {
            await MockInterview.updateOne(
              { _id: id },
              {
                $push: {
                  turns: {
                    role: "ai",
                    content: accumulatedAiResponse.trim(),
                    timestamp: new Date(),
                  },
                },
              }
            );
          }

          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        } catch (streamErr) {
          const errMsg = streamErr instanceof Error ? streamErr.message : "Stream error";
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: errMsg })}\n\n`));
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, { headers: SSE_HEADERS });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
