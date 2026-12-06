import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";

import { enforceRateLimit } from "@/lib/middleware/rate-limit";
import { analyzeSkillGaps } from "@/lib/services/delta.service";
import { generateEmbedding } from "@/lib/services/embedding.service";
import { generateLearningRoadmap } from "@/lib/services/roadmap.service";
import connectDB from "@/shared/database/db";
import { verifyAccessToken } from "@/shared/lib/tokens";
import { calculateAtsScore,cosineSimilarity } from "@/shared/lib/vector-math";
import Resume from "@/shared/models/resume.model";
import Roadmap from "@/shared/models/roadmap.model";

const analyzePayloadSchema = z.object({
  resumeId: z.string().optional(),
  rawResumeText: z.string().optional(),
  jobDescription: z.string().min(1, "Job description cannot be empty"),
  targetRole: z.string().min(1, "Target role cannot be empty"),
});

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
    const userId = payload.userId;

    const rateLimitError = enforceRateLimit(req, userId);
    if (rateLimitError) return rateLimitError;

    const body = (await req.json()) as unknown;
    const validation = analyzePayloadSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0]?.message || "Invalid payload" },
        { status: 400 }
      );
    }

    const { resumeId, rawResumeText, jobDescription, targetRole } = validation.data;

    await connectDB();

    let resumeText = rawResumeText?.trim() || "";
    if (resumeId) {
      const resumeDoc = await Resume.findOne({ _id: resumeId, userId }).lean();
      if (!resumeDoc) {
        return NextResponse.json({ error: "Resume not found" }, { status: 404 });
      }
      resumeText = resumeDoc.rawText || resumeText;
    } else if (!resumeText) {
      const latestResume = await Resume.findOne({ userId }).sort({ updatedAt: -1 }).lean();
      if (latestResume?.rawText) {
        resumeText = latestResume.rawText;
      }
    }

    if (!resumeText) {
      return NextResponse.json(
        { error: "No resume text found. Please provide resume text or upload one in Resume Studio first." },
        { status: 400 }
      );
    }

    const [resumeEmbedding, jdEmbedding] = await Promise.all([
      generateEmbedding(resumeText),
      generateEmbedding(jobDescription),
    ]);

    const vectorSimilarity = cosineSimilarity(resumeEmbedding, jdEmbedding);

    const gapAnalysis = await analyzeSkillGaps(resumeText, jobDescription);
    const roadmapResult = await generateLearningRoadmap(
      gapAnalysis.missingSkills,
      targetRole
    );

    const totalRequiredSkills =
      gapAnalysis.matchedSkills.length + gapAnalysis.missingSkills.length;
    const keywordOverlapRatio =
      totalRequiredSkills > 0
        ? gapAnalysis.matchedSkills.length / totalRequiredSkills
        : 0;

    const matchPercentage = calculateAtsScore(
      vectorSimilarity,
      keywordOverlapRatio
    );

    const roadmapDoc = await Roadmap.findOneAndUpdate(
      { userId, targetRole },
      {
        userId,
        targetRole,
        matchPercentage,
        missingSkills: gapAnalysis.missingSkills.map((m) => ({
          skill: m.skill,
          tier: m.tier,
          rationale: m.whyCrucial,
          miniProject: m.miniProject,
          interviewPitch: m.interviewPitch,
        })),
        weeklySprints: roadmapResult.weeklySprints.map((s) => ({
          week: s.week,
          focus: s.focus,
          deliverable: s.deliverable,
        })),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return NextResponse.json(
      {
        matchPercentage,
        matchedSkills: gapAnalysis.matchedSkills,
        missingSkills: gapAnalysis.missingSkills,
        weeklySprints: roadmapResult.weeklySprints,
        roadmapId: roadmapDoc._id.toString(),
      },
      { status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const accessToken = req.cookies.get("accessToken")?.value;
    if (!accessToken) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = await verifyAccessToken(accessToken);
    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const roadmap = await Roadmap.findOne({ userId: payload.userId }).sort({ updatedAt: -1 }).lean();
    if (!roadmap) return NextResponse.json({ roadmap: null }, { status: 200 });

    return NextResponse.json(
      {
        roadmap: {
          roadmapId: roadmap._id.toString(),
          targetRole: roadmap.targetRole,
          matchPercentage: roadmap.matchPercentage,
          matchedSkills: [],
          missingSkills: roadmap.missingSkills.map((m) => ({
            skill: m.skill,
            tier: m.tier,
            whyCrucial: m.rationale,
            miniProject: m.miniProject,
            interviewPitch: m.interviewPitch,
          })),
          weeklySprints: roadmap.weeklySprints,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
