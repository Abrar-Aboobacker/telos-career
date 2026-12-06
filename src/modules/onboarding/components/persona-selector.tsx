"use client";

import React from "react";
import { ArrowRight, Briefcase, CheckCircle2, GraduationCap } from "lucide-react";

import { Button } from "@/shared/components/ui/button";

interface PersonaSelectorProps {
  selectedPersona: "student" | "professional" | null;
  onSelectPersona: (persona: "student" | "professional") => void;
  onContinue: () => void;
}

export function PersonaSelector({
  selectedPersona,
  onSelectPersona,
  onContinue,
}: PersonaSelectorProps) {
  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Welcome to TelosCareer
        </h1>
        <p className="text-sm text-muted-foreground max-w-lg mx-auto">
          To customize your career engineering platform, tell us about your current professional journey.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Student Card */}
        <div
          onClick={() => onSelectPersona("student")}
          className={`group cursor-pointer rounded-xl border p-5 transition-all text-left relative flex flex-col justify-between ${
            selectedPersona === "student"
              ? "border-emerald-500 bg-emerald-500/[0.04] ring-1 ring-emerald-500/40 shadow-sm"
              : "border-border bg-card hover:border-foreground/30 hover:bg-muted/30"
          }`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div
                className={`h-10 w-10 rounded-lg flex items-center justify-center border ${
                  selectedPersona === "student"
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                    : "bg-muted border-border text-foreground"
                }`}
              >
                <GraduationCap className="h-5 w-5" />
              </div>
              {selectedPersona === "student" && (
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              )}
            </div>

            <div>
              <h2 className="text-base font-semibold text-foreground">
                Student or Career Explorer
              </h2>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                Starting out, college graduate, or switching into tech. Need guidance finding the right role.
              </p>
            </div>

            <ul className="space-y-1.5 pt-2 border-t border-border/60 text-xs text-muted-foreground">
              <li className="flex items-center gap-1.5">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>Brototype-style Career Discovery Quiz</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>Auto-generated 4-week starter roadmap</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>No existing resume required</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Working Professional Card */}
        <div
          onClick={() => onSelectPersona("professional")}
          className={`group cursor-pointer rounded-xl border p-5 transition-all text-left relative flex flex-col justify-between ${
            selectedPersona === "professional"
              ? "border-emerald-500 bg-emerald-500/[0.04] ring-1 ring-emerald-500/40 shadow-sm"
              : "border-border bg-card hover:border-foreground/30 hover:bg-muted/30"
          }`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div
                className={`h-10 w-10 rounded-lg flex items-center justify-center border ${
                  selectedPersona === "professional"
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                    : "bg-muted border-border text-foreground"
                }`}
              >
                <Briefcase className="h-5 w-5" />
              </div>
              {selectedPersona === "professional" && (
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              )}
            </div>

            <div>
              <h2 className="text-base font-semibold text-foreground">
                Working Professional
              </h2>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                Currently employed in tech or experienced engineer targeting mid, senior, or staff promotion.
              </p>
            </div>

            <ul className="space-y-1.5 pt-2 border-t border-border/60 text-xs text-muted-foreground">
              <li className="flex items-center gap-1.5">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>PDF Resume auto-parsing & ingestion</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>Target role vector ATS gap analysis</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>Instant interview simulator access</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <Button
          onClick={onContinue}
          disabled={!selectedPersona}
          className="h-10 px-6 font-mono text-xs font-semibold flex items-center gap-2"
        >
          <span>Continue</span>
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
