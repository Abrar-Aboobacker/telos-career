"use client";

import React, { useEffect,useState } from "react";
import { AlertCircle,Compass, Loader2, Sparkles } from "lucide-react";

import { GapStratifier } from "@/components/delta/gap-stratifier";
import { MatchGauge } from "@/components/delta/match-gauge";
import { RoadmapTimeline } from "@/components/delta/roadmap-timeline";
import type { MissingSkillItem } from "@/lib/validators/delta.validator";
import type { WeeklySprint } from "@/lib/validators/roadmap.validator";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { apiClient } from "@/shared/lib/api-client";

interface DeltaAnalysisResult {
  matchPercentage: number;
  matchedSkills: string[];
  missingSkills: MissingSkillItem[];
  weeklySprints: WeeklySprint[];
  roadmapId: string;
}

export default function TelosDeltaPage() {
  const [targetRole, setTargetRole] = useState("Full Stack AI Engineer");
  const [jobDescription, setJobDescription] = useState("");
  const [rawResumeText, setRawResumeText] = useState("");
  const [showCustomResume, setShowCustomResume] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DeltaAnalysisResult | null>(null);

  useEffect(() => {
    apiClient<{ roadmap: (DeltaAnalysisResult & { targetRole?: string }) | null }>("/api/delta/analyze")
      .then((res) => {
        if (res.data?.roadmap) {
          setResult(res.data.roadmap);
          if (res.data.roadmap.targetRole) setTargetRole(res.data.roadmap.targetRole);
        }
      })
      .catch(() => {});
  }, []);

  const handleRunAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobDescription.trim()) return setError("Please paste a target job description to run analysis");
    setLoading(true);
    setError(null);

    const payload = {
      targetRole: targetRole.trim() || "Software Engineer",
      jobDescription: jobDescription.trim(),
      ...(showCustomResume && rawResumeText.trim() ? { rawResumeText: rawResumeText.trim() } : {}),
    };

    const res = await apiClient<DeltaAnalysisResult>("/api/delta/analyze", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setLoading(false);
    if (res.error || !res.data) return setError(res.error || "Failed to complete gap analysis");
    setResult(res.data);
  };

  return (
    <div className="space-y-6 max-w-6xl pb-12">
      {/* Top Section: Inputs */}
      <div className="p-5 rounded-lg bg-card border border-border space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-foreground flex items-center gap-2">
              <Compass className="h-4 w-4 text-emerald-500" />
              TelosDelta Intelligence Engine
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-medium">
                VECTOR COSINE MATCH
              </span>
            </h2>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Paste a target job description to compute vector gap similarity and 4-week progression.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCustomResume(!showCustomResume)}
            className="text-[11px] font-mono text-muted-foreground hover:text-foreground underline decoration-dotted self-start sm:self-auto"
          >
            {showCustomResume ? "Hide Custom Resume" : "+ Provide Custom Resume Text"}
          </button>
        </div>

        <form onSubmit={handleRunAnalysis} className="space-y-3.5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-mono uppercase text-muted-foreground">Target Role</label>
              <Input
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Full Stack AI Engineer"
                className="h-8 text-xs bg-background border-border text-foreground"
              />
            </div>
            <div className="md:col-span-2 space-y-1">
              <label className="text-[11px] font-mono uppercase text-muted-foreground">
                Target Job Description / Tech Spec
              </label>
              <textarea
                rows={4}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the full job description or key technical requirements here..."
                className="w-full text-xs p-2.5 rounded-lg bg-background border border-border text-foreground resize-none focus:outline-none focus:ring-1 focus:ring-ring font-mono"
              />
            </div>
          </div>

          {showCustomResume && (
            <div className="space-y-1 pt-1">
              <label className="text-[11px] font-mono uppercase text-muted-foreground">
                Optional: Override Resume Text (uses saved profile by default)
              </label>
              <textarea
                rows={3}
                value={rawResumeText}
                onChange={(e) => setRawResumeText(e.target.value)}
                placeholder="Paste alternate raw resume text if you wish to override your saved resume..."
                className="w-full text-xs p-2.5 rounded-lg bg-background border border-border text-foreground resize-none focus:outline-none focus:ring-1 focus:ring-ring font-mono"
              />
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            {error ? (
              <div className="flex items-center gap-1.5 text-xs text-destructive font-mono">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>{error}</span>
              </div>
            ) : <div />}

            <Button type="submit" disabled={loading} className="h-8 px-4 text-xs font-medium">
              {loading ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  Computing Embeddings & Matrix...
                </>
              ) : (
                <>
                  <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                  Run Gap Analysis
                </>
              )}
            </Button>
          </div>
        </form>
      </div>

      {/* Results Section */}
      {result && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <MatchGauge
              score={result.matchPercentage}
              label="ATS Vector Match"
              subtext="65% semantic embedding cosine + 35% keyword overlap"
            />
            <div className="md:col-span-2 p-5 rounded-lg bg-card border border-border flex flex-col justify-between shadow-xs">
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">TELEMETRY SUMMARY</span>
                <h3 className="text-sm font-semibold text-foreground tracking-tight">Target Track: {targetRole}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Vector cosine similarity mapped against target requirements. Differentiators highlight high-leverage architectural skills.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-4 border-t border-border text-center font-mono">
                <div className="p-2 rounded bg-muted/30 border border-border">
                  <div className="text-base font-bold text-emerald-500">{result.matchedSkills.length}</div>
                  <div className="text-[10px] text-muted-foreground uppercase">Matched</div>
                </div>
                <div className="p-2 rounded bg-muted/30 border border-border">
                  <div className="text-base font-bold text-amber-500">
                    {result.missingSkills.filter((s) => s.tier === "differentiator").length}
                  </div>
                  <div className="text-[10px] text-muted-foreground uppercase">Differentiators</div>
                </div>
                <div className="p-2 rounded bg-muted/30 border border-border">
                  <div className="text-base font-bold text-foreground">
                    {result.missingSkills.filter((s) => s.tier === "baseline").length}
                  </div>
                  <div className="text-[10px] text-muted-foreground uppercase">Baselines</div>
                </div>
              </div>
            </div>
          </div>

          <GapStratifier missingSkills={result.missingSkills} matchedSkills={result.matchedSkills} />
          <RoadmapTimeline weeklySprints={result.weeklySprints} />
        </div>
      )}
    </div>
  );
}
