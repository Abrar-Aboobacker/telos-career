import Link from "next/link";
import { cookies } from "next/headers";
import { verifyAccessToken, verifyRefreshToken } from "@/lib/auth/tokens";
import connectDB from "@/lib/db";
import User from "@/lib/models/user.model";
import Resume from "@/lib/models/resume.model";
import Roadmap from "@/lib/models/roadmap.model";
import MockInterview from "@/lib/models/interview.model";
import { Button } from "@/components/ui/button";
import {
  Target,
  FileCheck2,
  GitPullRequestDraft,
  Flame,
  ArrowUpRight,
  Sparkles,
  Layers,
  ChevronRight,
} from "lucide-react";

async function getDashboardTelemetry() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  const refreshToken = cookieStore.get("refreshToken")?.value;

  let userId: string | undefined;

  if (accessToken) {
    const payload = await verifyAccessToken(accessToken);
    if (payload?.userId) userId = payload.userId;
  }
  if (!userId && refreshToken) {
    const payload = await verifyRefreshToken(refreshToken);
    if (payload?.userId) userId = payload.userId;
  }

  if (!userId) return null;

  try {
    await connectDB();
    const [user, resume, roadmap, interview] = await Promise.all([
      User.findById(userId).select("targetRole").lean(),
      Resume.findOne({ userId }).select("atsScore").sort({ updatedAt: -1 }).lean(),
      Roadmap.findOne({ userId }).select("matchPercentage missingSkills").sort({ updatedAt: -1 }).lean(),
      MockInterview.findOne({ userId, status: "completed" }).select("overallScore starRubric").sort({ updatedAt: -1 }).lean(),
    ]);

    const differentiatorCount =
      roadmap?.missingSkills?.filter((s) => s.tier === "differentiator").length ?? 0;

    const starAvg =
      interview?.starRubric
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
  } catch (error) {
    console.error("Dashboard telemetry error:", error);
    return null;
  }
}

export default async function DashboardPage() {
  const telemetry = await getDashboardTelemetry();

  const metrics = [
    {
      label: "TARGET ROLE",
      value: telemetry?.targetRole ?? "Full Stack AI Engineer",
      subtext: "Primary track target",
      icon: Target,
      isMono: false,
      accent: "text-zinc-100",
    },
    {
      label: "ATS VECTOR MATCH",
      value: `${telemetry?.vectorMatch ?? 82}%`,
      subtext: "Semantic similarity against JD",
      icon: FileCheck2,
      isMono: true,
      accent: "text-emerald-400",
    },
    {
      label: "DIFFERENTIATOR GAPS",
      value: `${telemetry?.differentiators ?? 2} Critical`,
      subtext: "High-ROI interview leverage skills",
      icon: GitPullRequestDraft,
      isMono: true,
      accent: "text-amber-400",
    },
    {
      label: "STAR RUBRIC AVG",
      value: telemetry?.starAvg ?? "8.3/10",
      subtext: "Situation, Task, Action, Result",
      icon: Flame,
      isMono: true,
      accent: "text-emerald-400",
    },
  ];

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Telemetry Metric Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {metrics.map((m, idx) => {
          const Icon = m.icon;
          return (
            <div
              key={idx}
              className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-lg relative overflow-hidden backdrop-blur-sm"
            >
              <div className="flex items-center justify-between text-zinc-500 mb-2">
                <span className="text-[10px] font-mono tracking-wider">{m.label}</span>
                <Icon className="h-3.5 w-3.5" />
              </div>
              <div
                className={`text-xl font-semibold tracking-tight ${m.accent} ${
                  m.isMono ? "font-mono" : "truncate"
                }`}
              >
                {m.value}
              </div>
              <p className="text-[11px] text-zinc-500 mt-1 truncate">{m.subtext}</p>
            </div>
          );
        })}
      </div>

      {/* Bento Grid Module Launchers */}
      <div>
        <div className="flex items-center justify-between mb-3.5">
          <div>
            <h2 className="text-xs font-semibold text-zinc-200 tracking-tight">
              CORE READINESS MODULES
            </h2>
            <p className="text-[11px] text-zinc-500">
              Interactive AI subsystems for document synthesis, skill roadmaps, and adaptive voice interviews
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* TelosDelta Engine */}
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-5 flex flex-col justify-between hover:border-zinc-700 transition-colors relative group">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  ACTIVE SYNC
                </span>
                <Sparkles className="h-4 w-4 text-zinc-500 group-hover:text-zinc-200 transition-colors" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-1.5">
                  TelosDelta Engine
                  <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500 group-hover:text-zinc-200 transition-colors" />
                </h3>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  Vector semantic gap analysis comparing candidate text against target JD embeddings. Categorizes baseline vs differentiator skills.
                </p>
              </div>
            </div>
            <div className="pt-5 mt-4 border-t border-zinc-800/80 flex items-center justify-between">
              <span className="text-[11px] font-mono text-zinc-500">2 Sprints queued</span>
              <Button
                variant="outline"
                size="sm"
                asChild
                className="h-8 text-xs bg-zinc-950 border-zinc-800 text-zinc-200 hover:bg-zinc-800 hover:text-zinc-100"
              >
                <Link href="/dashboard/delta">
                  View Roadmap
                  <ChevronRight className="ml-1 h-3 w-3" />
                </Link>
              </Button>
            </div>
          </div>

          {/* TelosCraft Suite */}
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-5 flex flex-col justify-between hover:border-zinc-700 transition-colors relative group">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-300">
                  ATS OPTIMIZED
                </span>
                <FileCheck2 className="h-4 w-4 text-zinc-500 group-hover:text-zinc-200 transition-colors" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-1.5">
                  TelosCraft Studio
                  <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500 group-hover:text-zinc-200 transition-colors" />
                </h3>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  Deterministic structure compliance and generative impact quantification with real-time split-pane ATS PDF export.
                </p>
              </div>
            </div>
            <div className="pt-5 mt-4 border-t border-zinc-800/80 flex items-center justify-between">
              <span className="text-[11px] font-mono text-emerald-400">Score: 88/100</span>
              <Button
                variant="outline"
                size="sm"
                asChild
                className="h-8 text-xs bg-zinc-950 border-zinc-800 text-zinc-200 hover:bg-zinc-800 hover:text-zinc-100"
              >
                <Link href="/dashboard/craft">
                  Open Studio
                  <ChevronRight className="ml-1 h-3 w-3" />
                </Link>
              </Button>
            </div>
          </div>

          {/* TelosSim Simulator */}
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-5 flex flex-col justify-between hover:border-zinc-700 transition-colors relative group">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  REAL-TIME VOICE
                </span>
                <Layers className="h-4 w-4 text-zinc-500 group-hover:text-zinc-200 transition-colors" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-1.5">
                  TelosSim Mock Voice
                  <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500 group-hover:text-zinc-200 transition-colors" />
                </h3>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  Dynamic probing technical interviewer using Gemini 2.0 Flash. Evaluates candidate depth across full STAR evaluation matrix.
                </p>
              </div>
            </div>
            <div className="pt-5 mt-4 border-t border-zinc-800/80 flex items-center justify-between">
              <span className="text-[11px] font-mono text-zinc-500">Last turn: 8.3 STAR</span>
              <Button
                size="sm"
                asChild
                className="h-8 text-xs bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-medium"
              >
                <Link href="/dashboard/sim">
                  Start Simulation
                  <ChevronRight className="ml-1 h-3 w-3" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
