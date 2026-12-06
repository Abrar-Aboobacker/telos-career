import mongoose from "mongoose";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { enforceRateLimit } from "@/lib/middleware/rate-limit";
import { evaluateInterviewTranscript } from "@/lib/services/evaluator.service";
import type { StarEvaluationOutput } from "@/lib/validators/evaluator.validator";
import connectDB from "@/shared/database/db";
import { verifyAccessToken } from "@/shared/lib/tokens";
import MockInterview from "@/shared/models/interview.model";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// Deduplicate concurrent evaluation calls (e.g. React StrictMode double mounts)
const inFlightEvaluations = new Map<string, Promise<StarEvaluationOutput>>();

async function getOrComputeEvaluation(
  id: string,
  turns: Array<{ role: string; content: string }>,
  jobRole: string
): Promise<StarEvaluationOutput> {
  const existing = inFlightEvaluations.get(id);
  if (existing) return existing;

  const task = evaluateInterviewTranscript(turns, jobRole).finally(() => {
    inFlightEvaluations.delete(id);
  });
  inFlightEvaluations.set(id, task);
  return task;
}

async function handleEvaluation(req: NextRequest, context: RouteContext) {
  try {
    const accessToken = req.cookies.get("accessToken")?.value;
    if (!accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = await verifyAccessToken(accessToken);
    if (!payload?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid interview ID" }, { status: 400 });
    }

    await connectDB();
    const interview = await MockInterview.findOne({
      _id: id,
      userId: payload.userId,
    }).lean();

    if (!interview) {
      return NextResponse.json({ error: "Interview not found" }, { status: 404 });
    }

    if (interview.status !== "completed") {
      return NextResponse.json(
        { error: "Interview session must be concluded before evaluation" },
        { status: 400 }
      );
    }

    if (
      typeof interview.overallScore === "number" &&
      interview.starRubric &&
      interview.feedbackSummary
    ) {
      return NextResponse.json(
        {
          overallScore: interview.overallScore,
          starRubric: interview.starRubric,
          feedbackSummary: interview.feedbackSummary,
          strengths: interview.strengths || [],
          growthAreas: interview.growthAreas || [],
          annotatedTurns: interview.annotatedTurns || [],
          interview,
          cached: true,
        },
        { status: 200 }
      );
    }

    const rateLimitError = enforceRateLimit(req, payload.userId);
    if (rateLimitError) return rateLimitError;

    const evaluation = await getOrComputeEvaluation(id, interview.turns, interview.jobRole);

    const updated = await MockInterview.findByIdAndUpdate(
      id,
      {
        $set: {
          overallScore: evaluation.overallScore,
          starRubric: evaluation.starRubric,
          feedbackSummary: evaluation.summary,
          strengths: evaluation.strengths,
          growthAreas: evaluation.growthAreas,
          annotatedTurns: evaluation.annotatedTurns,
        },
      },
      { new: true }
    ).lean();

    return NextResponse.json(
      {
        overallScore: evaluation.overallScore,
        starRubric: evaluation.starRubric,
        feedbackSummary: evaluation.summary,
        strengths: evaluation.strengths,
        growthAreas: evaluation.growthAreas,
        annotatedTurns: evaluation.annotatedTurns,
        interview: updated || interview,
        cached: false,
      },
      { status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest, context: RouteContext) {
  return handleEvaluation(req, context);
}

export async function GET(req: NextRequest, context: RouteContext) {
  return handleEvaluation(req, context);
}
