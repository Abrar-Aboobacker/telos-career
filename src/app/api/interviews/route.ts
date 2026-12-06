import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { enforceRateLimit } from "@/lib/middleware/rate-limit";
import { getInitialInterviewQuestion } from "@/lib/services/interview-machine.service";
import { startInterviewSchema } from "@/lib/validators/interview.validator";
import connectDB from "@/shared/database/db";
import { verifyAccessToken } from "@/shared/lib/tokens";
import MockInterview from "@/shared/models/interview.model";

export async function POST(req: NextRequest) {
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

    const body = (await req.json()) as unknown;
    const validation = startInterviewSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0]?.message || "Invalid payload" },
        { status: 400 }
      );
    }

    const { jobRole, difficulty, resumeSummary } = validation.data;

    await connectDB();

    const initialQuestion = await getInitialInterviewQuestion(jobRole, difficulty);

    const interview = await MockInterview.create({
      userId: payload.userId,
      jobRole,
      difficulty,
      status: "active",
      feedbackSummary: resumeSummary,
      turns: [
        {
          role: "ai",
          content: initialQuestion,
          timestamp: new Date(),
        },
      ],
    });

    return NextResponse.json({ interviewId: interview._id.toString() }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const accessToken = req.cookies.get("accessToken")?.value;
    if (!accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = await verifyAccessToken(accessToken);
    if (!payload?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const interviews = await MockInterview.find({ userId: payload.userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    return NextResponse.json({ interviews }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

