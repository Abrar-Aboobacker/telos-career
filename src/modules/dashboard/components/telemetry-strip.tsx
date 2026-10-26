import { Target, FileCheck2, GitPullRequestDraft, Flame } from "lucide-react";
import { DashboardTelemetryData } from "../repositories/dashboard.repository";

interface TelemetryStripProps {
  telemetry: DashboardTelemetryData | null;
}

export function TelemetryStrip({ telemetry }: TelemetryStripProps) {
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
  );
}
