import mongoose from "mongoose";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { enforceRateLimit } from "@/lib/middleware/rate-limit";
import { evaluateInterviewTranscript } from "@/lib/services/evaluator.service";
import connectDB from "@/shared/database/db";
import { verifyAccessToken } from "@/shared/lib/tokens";
import MockInterview from "@/shared/models/interview.model";

interface RouteContext {
  params: Promise<{ id: string }>;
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
    });

    if (!interview) {
      return NextResponse.json({ error: "Interview not found" }, { status: 404 });
    }

    if (interview.status !== "completed") {
      return NextResponse.json(
        { error: "Interview session must be concluded before evaluation" },
        { status: 400 }
      );
    }

    // Return cached evaluation if already calculated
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

    // Generate new STAR evaluation
    const evaluation = await evaluateInterviewTranscript(
      interview.turns,
      interview.jobRole
    );

    // Persist new evaluation metrics into MongoDB
    interview.overallScore = evaluation.overallScore;
    interview.starRubric = evaluation.starRubric;
    interview.feedbackSummary = evaluation.summary;
    interview.strengths = evaluation.strengths;
    interview.growthAreas = evaluation.growthAreas;
    interview.annotatedTurns = evaluation.annotatedTurns;

    await interview.save();

    return NextResponse.json(
      {
        overallScore: interview.overallScore,
        starRubric: interview.starRubric,
        feedbackSummary: interview.feedbackSummary,
        strengths: interview.strengths,
        growthAreas: interview.growthAreas,
        annotatedTurns: interview.annotatedTurns,
        interview,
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
