"use client";

import React, { useState } from "react";
import { ArrowRight, Loader2, Play, ShieldAlert } from "lucide-react";
import { useRouter } from "next/navigation";

import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";

const DIFFICULTY_OPTIONS = [
  {
    id: "entry",
    label: "Entry Level",
    desc: "Foundations, syntax, core APIs, and structured debugging.",
    badgeClass: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    id: "mid",
    label: "Mid-Level",
    desc: "Service boundaries, database queries, async patterns, and testing.",
    badgeClass: "border-cyan-500/30 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
  },
  {
    id: "senior",
    label: "Senior / Staff",
    desc: "Distributed systems, architectural trade-offs, p99 latencies, and failure modes.",
    badgeClass: "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
] as const;

export default function SimLaunchpadPage() {
  const router = useRouter();
  const [jobRole, setJobRole] = useState("Full Stack Software Engineer");
  const [difficulty, setDifficulty] = useState<"entry" | "mid" | "senior">("senior");
  const [resumeSummary, setResumeSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStartInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobRole.trim()) {
      setError("Please specify a target role");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const res = await fetch("/api/interviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobRole: jobRole.trim(),
          difficulty,
          resumeSummary: resumeSummary.trim() || undefined,
        }),
      });

      const data = (await res.json()) as { interviewId?: string; error?: string };
      if (!res.ok || !data.interviewId) {
        throw new Error(data.error || "Failed to start interview session");
      }

      router.push(`/dashboard/sim/${data.interviewId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to initiate simulation");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground dark:bg-zinc-950 p-6 md:p-10">
      <div className="max-w-3xl mx-auto space-y-8">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              TelosSim Adaptive Engine
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Technical Bar-Raiser Simulation
          </h1>
          <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
            Practice real-time technical interviews with an adaptive AI Hiring Manager evaluating your depth,
            architectural trade-offs, and failure mode awareness.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleStartInterview} className="space-y-6">
          <Card className="p-5 border-border bg-card/80 space-y-4 shadow-sm">
            <div>
              <label className="text-xs font-semibold text-foreground block mb-1.5">
                Target Engineering Role
              </label>
              <Input
                value={jobRole}
                onChange={(e) => setJobRole(e.target.value)}
                placeholder="e.g. Staff Backend Architect, Senior Full Stack Engineer"
                required
                className="bg-background text-sm font-sans"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground block mb-2">
                Experience & Difficulty Tier
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {DIFFICULTY_OPTIONS.map((opt) => {
                  const isSelected = difficulty === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDifficulty(opt.id)}
                      className={`p-3.5 rounded-lg border text-left transition-all ${
                        isSelected
                          ? "border-foreground bg-accent/60 shadow-xs"
                          : "border-border bg-background/50 hover:border-foreground/40"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-semibold text-foreground">{opt.label}</span>
                        <Badge variant="outline" className={`text-[9px] uppercase font-mono px-1.5 ${opt.badgeClass}`}>
                          {opt.id}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-muted-foreground leading-snug">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground block mb-1.5">
                Key Skills or Resume Context (Optional)
              </label>
              <textarea
                value={resumeSummary}
                onChange={(e) => setResumeSummary(e.target.value)}
                placeholder="e.g., Proficient in Next.js, Node.js, Kafka, Redis, and distributed systems. 4+ years of microservices experience."
                rows={3}
                className="w-full resize-none rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-ring font-sans"
              />
            </div>
          </Card>

          <Button
            type="submit"
            disabled={loading}
            className="w-full h-11 text-sm font-mono font-medium bg-foreground text-background hover:bg-foreground/90 transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Spinning Up Bar-Raiser Engine...</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" />
                <span>Begin Live Simulation</span>
                <ArrowRight className="h-4 w-4 ml-1" />
              </>
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
