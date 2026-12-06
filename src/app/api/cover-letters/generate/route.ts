import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";

import { enforceRateLimit } from "@/lib/middleware/rate-limit";
import { CoverLetterRepository } from "@/modules/craft/repositories/cover-letter.repository";
import { ResumeRepository } from "@/modules/craft/repositories/resume.repository";
import { generateCoverLetter } from "@/modules/craft/services/cover-letter.service";
import { coverLetterInputSchema } from "@/modules/craft/validators/cover-letter.validator";
import { verifyAccessToken, verifyRefreshToken } from "@/shared/lib/tokens";

export async function POST(req: NextRequest) {
  try {
    const accessToken = req.cookies.get("accessToken")?.value;
    const refreshToken = req.cookies.get("refreshToken")?.value;

    let userId: string | undefined;

    if (accessToken) {
      const accessPayload = await verifyAccessToken(accessToken);
      if (accessPayload?.userId) userId = accessPayload.userId;
    }

    if (!userId && refreshToken) {
      const refreshPayload = await verifyRefreshToken(refreshToken);
      if (refreshPayload?.userId) userId = refreshPayload.userId;
    }

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized: Active session required" },
        { status: 401 }
      );
    }

    const rateLimitError = enforceRateLimit(req, userId);
    if (rateLimitError) return rateLimitError;

    const body = (await req.json()) as unknown;
    const parsed = coverLetterInputSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input data" },
        { status: 400 }
      );
    }

    const { companyName, jobDescription, targetRole, resumeData } = parsed.data;

    let finalResumeData = resumeData;
    if (!finalResumeData) {
      const userResume = await ResumeRepository.getByUserId(userId);
      if (userResume?.parsedData) {
        finalResumeData = userResume.parsedData as unknown as Record<string, unknown>;
      }
    }

    const content = await generateCoverLetter(
      finalResumeData,
      jobDescription,
      companyName
    );

    const doc = await CoverLetterRepository.create({
      userId,
      companyName,
      targetRole: targetRole || "Software Engineer",
      jobDescription,
      content,
    });

    return NextResponse.json(
      {
        id: doc._id.toString(),
        content: doc.content,
        createdAt: doc.createdAt,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Cover Letter Route Error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to generate cover letter";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
