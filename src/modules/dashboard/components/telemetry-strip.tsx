import { Compass, Flame, GitPullRequestDraft, Target } from "lucide-react";

import type { DashboardTelemetryData } from "../repositories/dashboard.repository";

interface TelemetryStripProps {
  telemetry: DashboardTelemetryData | null;
}

export function TelemetryStrip({ telemetry }: TelemetryStripProps) {
  const readiness = telemetry?.readinessScore ?? 0;
  const readinessColor =
    readiness >= 75
      ? "text-emerald-500 dark:text-emerald-400"
      : readiness >= 50
      ? "text-amber-500 dark:text-amber-400"
      : "text-foreground";

  const metrics = [
    {
      label: "TARGET ROLE READINESS",
      value: `${readiness}%`,
      subtext: telemetry?.targetRole || "Full Stack AI Engineer",
      icon: Target,
      isMono: true,
      accent: readinessColor,
      badge: "COMPOSITE",
    },
    {
      label: "ATS SEMANTIC MATCH",
      value: `${telemetry?.atsSemanticMatch ?? 0}%`,
      subtext: "Job description keyword & skill match",
      icon: Compass,
      isMono: true,
      accent: "text-emerald-500 dark:text-emerald-400",
      badge: "SKILL MATCH",
    },
    {
      label: "ACTIVE GAPS TO CLOSE",
      value: `${telemetry?.activeGapsCount ?? 0} Critical`,
      subtext: `${telemetry?.totalGapsCount ?? 0} total skills mapped`,
      icon: GitPullRequestDraft,
      isMono: true,
      accent: "text-amber-500 dark:text-amber-400",
      badge: "ROADMAP",
    },
    {
      label: "MOCK INTERVIEW PERFORMANCE",
      value: telemetry?.starAverage ? `${telemetry.starAverage}/10` : "No Sessions",
      subtext: `${telemetry?.interviewCount ?? 0} completed session${telemetry?.interviewCount === 1 ? "" : "s"}`,
      icon: Flame,
      isMono: true,
      accent: telemetry?.starAverage
        ? "text-emerald-500 dark:text-emerald-400"
        : "text-muted-foreground",
      badge: "INTERVIEWS",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
      {metrics.map((m, idx) => {
        const Icon = m.icon;
        return (
          <div
            key={idx}
            className="group relative bg-card border border-border p-4 rounded-lg overflow-hidden transition-all duration-200 hover:border-foreground/20 hover:shadow-xs"
          >
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-foreground/10 to-transparent group-hover:via-foreground/20 transition-all" />

            <div className="flex items-center justify-between text-muted-foreground mb-2.5">
              <span className="text-[10px] font-mono tracking-wider font-medium uppercase">
                {m.label}
              </span>
              <Icon className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
            </div>

            <div
              className={`text-2xl font-semibold tracking-tight ${m.accent} ${
                m.isMono ? "font-mono" : "truncate"
              }`}
            >
              {m.value}
            </div>

            <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/50">
              <p className="text-[11px] text-muted-foreground truncate">{m.subtext}</p>
              {m.badge && (
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border shrink-0">
                  {m.badge}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
