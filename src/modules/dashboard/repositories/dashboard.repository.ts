import connectDB from "@/shared/database/db";
import MockInterview from "@/shared/models/interview.model";
import Resume from "@/shared/models/resume.model";
import Roadmap from "@/shared/models/roadmap.model";
import User from "@/shared/models/user.model";

export interface DashboardTelemetryData {
  targetRole: string;
  atsScore: number;
  vectorMatch: number;
  differentiators: number;
  starAvg: string;
}

export class DashboardRepository {
  static async getTelemetry(userId: string): Promise<DashboardTelemetryData | null> {
    await connectDB();

    const [user, resume, roadmap, interview] = await Promise.all([
      User.findById(userId).select("targetRole").lean(),
      Resume.findOne({ userId }).select("atsScore").sort({ updatedAt: -1 }).lean(),
      Roadmap.findOne({ userId }).select("matchPercentage missingSkills").sort({ updatedAt: -1 }).lean(),
      MockInterview.findOne({ userId, status: "completed" }).select("overallScore starRubric").sort({ updatedAt: -1 }).lean(),
    ]);

    const differentiatorCount =
      roadmap?.missingSkills?.filter((s) => s.tier === "differentiator").length ?? 0;

    const starAvg = interview?.starRubric
      ? (
          (interview.starRubric.situation +
            interview.starRubric.task +
            interview.starRubric.action +
            interview.starRubric.result) /
          4
        ).toFixed(1)
      : null;

    return {
      targetRole: user?.targetRole || "Full Stack AI Engineer",
      atsScore: resume?.atsScore ?? 88,
      vectorMatch: roadmap?.matchPercentage ?? 82,
      differentiators: differentiatorCount,
      starAvg: starAvg ? `${starAvg}/10` : "8.3/10",
    };
  }
}
