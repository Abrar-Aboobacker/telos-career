import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";

import { enforceRateLimit } from "@/lib/middleware/rate-limit";
import { ResumeRepository } from "@/modules/craft/repositories/resume.repository";
import { parseResumeToJSON } from "@/modules/craft/services/gemini.service";
import { enforceRateLimit } from "@/lib/middleware/rate-limit";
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

    const body = (await req.json()) as { rawText?: unknown; targetRole?: unknown };
    const { rawText, targetRole } = body;

    if (!rawText || typeof rawText !== "string" || rawText.trim().length === 0) {
      return NextResponse.json(
        { error: "Validation error: 'rawText' is required" },
        { status: 400 }
      );
    }

    const cleanRole =
      (targetRole && typeof targetRole === "string" ? targetRole.trim() : "") ||
      "Full Stack AI Engineer";

    const parsedData = await parseResumeToJSON(rawText);

    const title = parsedData.personalInfo?.name
      ? `${parsedData.personalInfo.name} - ${cleanRole}`
      : `${cleanRole} Resume`;

    const updatedResume = await ResumeRepository.upsertResume(userId, {
      title,
      targetRole: cleanRole,
      rawText,
      parsedData,
    });

    return NextResponse.json(
      {
        success: true,
        resume: {
          id: updatedResume._id.toString(),
          title: updatedResume.title,
          targetRole: updatedResume.targetRole,
          parsedData: updatedResume.parsedData,
          personalInfo: parsedData.personalInfo,
          categorizedSkills: parsedData.categorizedSkills,
          projects: parsedData.projects || [],
          updatedAt: updatedResume.updatedAt,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Resume Structure Route Error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to structure resume";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
