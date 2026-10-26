import { NextRequest, NextResponse } from "next/server";
import { verifyAccessToken, verifyRefreshToken } from "@/shared/lib/tokens";
import { parseResumeToJSON } from "@/modules/craft/services/gemini.service";
import connectDB from "@/shared/database/db";
import Resume from "@/shared/models/resume.model";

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

    const body = await req.json();
    const { rawText, targetRole } = body;

    if (!rawText || typeof rawText !== "string" || rawText.trim().length === 0) {
      return NextResponse.json(
        { error: "Validation error: 'rawText' is required" },
        { status: 400 }
      );
    }

    const cleanRole = (targetRole && typeof targetRole === "string" ? targetRole.trim() : "") || "Full Stack AI Engineer";

    // Call Gemini with strict zero-hallucination prompt
    const parsedData = await parseResumeToJSON(rawText);

    await connectDB();

    const title = parsedData.personalInfo?.name
      ? `${parsedData.personalInfo.name} - ${cleanRole}`
      : `${cleanRole} Resume`;

    // Upsert or create user's resume
    const updatedResume = await Resume.findOneAndUpdate(
      { userId },
      {
        userId,
        title,
        targetRole: cleanRole,
        rawText,
        parsedData: {
          skills: parsedData.skills || [],
          experience: parsedData.experience || [],
          education: parsedData.education || [],
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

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
          updatedAt: updatedResume.updatedAt,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Resume Structure Route Error:", error);
    const message = error instanceof Error ? error.message : "Failed to structure resume";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
