"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2, RotateCcw, Sparkles } from "lucide-react";

import { Button } from "@/shared/components/ui/button";

import type { CareerRecommendation } from "../validators/onboarding.validator";

interface CareerRecommendationStepProps {
  recommendation: CareerRecommendation;
  onConfirm: (selectedRole: string) => void;
  onRetake: () => void;
  isSubmitting: boolean;
}

export function CareerRecommendationStep({
  recommendation,
  onConfirm,
  onRetake,
  isSubmitting,
}: CareerRecommendationStepProps) {
  const [activeRole, setActiveRole] = useState(recommendation.primaryRole);

  return (
    <div className="w-full max-w-xl mx-auto space-y-6">
      <div className="text-center space-y-1.5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-xs font-mono">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Diagnostic Evaluation Complete</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Your Recommended Career Track
        </h1>
        <p className="text-xs text-muted-foreground">
          Calibrated using your problem-solving style, baseline, and industry hiring velocity.
        </p>
      </div>

      {/* Main Recommended Role Card */}
      <div className="rounded-xl border border-emerald-500/40 bg-card p-5 space-y-4 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 via-emerald-400 to-emerald-500" />

        <div className="flex items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-mono uppercase text-muted-foreground tracking-wider">
              Optimal Match
            </span>
            <h2 className="text-lg font-bold text-foreground">{activeRole}</h2>
          </div>
          <div className="text-right shrink-0 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg">
            <span className="text-xs font-mono text-muted-foreground block text-[10px]">
              FIT SCORE
            </span>
            <span className="text-lg font-bold font-mono text-emerald-500">
              {recommendation.matchScore}%
            </span>
          </div>
        </div>

        <p className="text-xs text-muted-foreground leading-relaxed">
          {recommendation.rationale}
        </p>

        <div className="space-y-1.5 pt-2 border-t border-border">
          <span className="text-[11px] font-mono text-foreground font-medium block">
            Core High-Demand Tech Stack:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {recommendation.coreSkills.map((skill) => (
              <span
                key={skill}
                className="text-[11px] font-mono px-2 py-0.5 rounded bg-muted text-foreground border border-border"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="p-3 rounded-lg border border-border/80 bg-muted/30">
          <span className="text-[10px] font-mono uppercase text-muted-foreground block">
            Week 1 Starting Focus:
          </span>
          <p className="text-xs text-foreground font-medium mt-0.5">
            {recommendation.startingFocus}
          </p>
        </div>
      </div>

      {/* Alternative Roles */}
      {recommendation.alternativeRoles.length > 0 && (
        <div className="space-y-2">
          <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
            Alternative Viable Tracks:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {recommendation.alternativeRoles.map((alt) => (
              <div
                key={alt.role}
                onClick={() => setActiveRole(alt.role)}
                className={`cursor-pointer rounded-lg border p-3 flex items-center justify-between text-xs font-medium transition-all ${
                  activeRole === alt.role
                    ? "border-emerald-500 bg-emerald-500/10 text-foreground"
                    : "border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                <span>{alt.role}</span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {alt.matchScore}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-border">
        <Button
          variant="ghost"
          size="sm"
          onClick={onRetake}
          disabled={isSubmitting}
          className="text-xs flex items-center gap-1.5"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Retake Quiz</span>
        </Button>

        <Button
          size="sm"
          disabled={isSubmitting}
          onClick={() => onConfirm(activeRole)}
          className="text-xs font-mono font-medium flex items-center gap-2"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>Confirm & Build 4-Week Roadmap</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
