import connectDB from "@/shared/database/db";
import MockInterview from "@/shared/models/interview.model";
import Resume from "@/shared/models/resume.model";
import Roadmap from "@/shared/models/roadmap.model";
import User from "@/shared/models/user.model";

export interface ActiveSprintData {
  week: number;
  focus: string;
  deliverable: string;
  keyConcepts?: string[];
  estimatedHours?: number;
}

export interface DashboardTelemetryData {
  targetRole: string;
  readinessScore: number;
  atsSemanticMatch: number;
  activeGapsCount: number;
  totalGapsCount: number;
  starAverage: string | null;
  interviewCount: number;
  activeSprint: ActiveSprintData | null;
}

export class DashboardRepository {
  static async getTelemetry(userId: string): Promise<DashboardTelemetryData | null> {
    await connectDB();

    // Fetch all real user documents concurrently in parallel
    const [user, latestResume, latestRoadmap, completedInterviews] = await Promise.all([
      User.findById(userId).select("targetRole name").lean(),
      Resume.findOne({ userId }).select("atsScore targetRole title").sort({ updatedAt: -1 }).lean(),
      Roadmap.findOne({ userId })
        .select("matchPercentage missingSkills weeklySprints targetRole")
        .sort({ updatedAt: -1 })
        .lean(),
      MockInterview.find({ userId, status: "completed" })
        .select("overallScore starRubric")
        .sort({ updatedAt: -1 })
        .lean(),
    ]);

    const targetRole =
      user?.targetRole ||
      latestRoadmap?.targetRole ||
      latestResume?.targetRole ||
      "Full Stack AI Engineer";

    const atsSemanticMatch = latestRoadmap?.matchPercentage ?? (latestResume?.atsScore ?? 0);

    const missingSkills = latestRoadmap?.missingSkills || [];
    const differentiatorGaps = missingSkills.filter((s) => s.tier === "differentiator");
    const activeGapsCount = differentiatorGaps.length;
    const totalGapsCount = missingSkills.length;

    // Calculate average STAR score across all completed interviews
    let starAverage: string | null = null;
    let avgScore100 = 0;

    if (completedInterviews.length > 0) {
      let totalPoints = 0;
      let countWithRubric = 0;

      for (const inv of completedInterviews) {
        if (inv.starRubric) {
          const rubricAvg =
            (inv.starRubric.situation +
              inv.starRubric.task +
              inv.starRubric.action +
              inv.starRubric.result) /
            4;
          totalPoints += rubricAvg;
          countWithRubric += 1;
        } else if (typeof inv.overallScore === "number") {
          totalPoints += inv.overallScore / 10;
          countWithRubric += 1;
        }
      }

      if (countWithRubric > 0) {
        const avg = totalPoints / countWithRubric;
        starAverage = avg.toFixed(1);
        avgScore100 = Math.round(avg * 10);
      }
    }

    // Composite Target Role Readiness percentage
    let readinessScore = 0;
    if (atsSemanticMatch > 0 && avgScore100 > 0) {
      readinessScore = Math.round(0.55 * atsSemanticMatch + 0.45 * avgScore100);
    } else if (atsSemanticMatch > 0) {
      readinessScore = Math.round(atsSemanticMatch * 0.9);
    } else if (avgScore100 > 0) {
      readinessScore = avgScore100;
    }

    // Active sprint from roadmap
    const activeSprint: ActiveSprintData | null =
      latestRoadmap?.weeklySprints && latestRoadmap.weeklySprints.length > 0
        ? {
            week: latestRoadmap.weeklySprints[0]?.week ?? 1,
            focus: latestRoadmap.weeklySprints[0]?.focus ?? "Core Foundation",
            deliverable: latestRoadmap.weeklySprints[0]?.deliverable ?? "Implementation",
            keyConcepts: latestRoadmap.weeklySprints[0]?.keyConcepts || [],
            estimatedHours: latestRoadmap.weeklySprints[0]?.estimatedHours || 15,
          }
        : null;

    return {
      targetRole,
      readinessScore,
      atsSemanticMatch,
      activeGapsCount,
      totalGapsCount,
      starAverage,
      interviewCount: completedInterviews.length,
      activeSprint,
    };
  }
}
