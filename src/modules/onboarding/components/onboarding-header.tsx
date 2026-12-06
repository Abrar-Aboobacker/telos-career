"use client";

import React from "react";
import Link from "next/link";

import { ThemeToggle } from "@/shared/components/theme-toggle";

interface OnboardingHeaderProps {
  currentStep: number;
  totalSteps: number;
  stepLabel: string;
}

export function OnboardingHeader({
  currentStep,
  totalSteps,
  stepLabel,
}: OnboardingHeaderProps) {
  const progressPercent = Math.round((currentStep / totalSteps) * 100);

  return (
    <header className="w-full border-b border-border/80 bg-background/80 backdrop-blur-md px-4 sm:px-8 py-3.5 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-3">
        <Link href="/" className="inline-block">
          <span className="text-base font-bold tracking-tight text-foreground font-mono">
            Telos<span className="text-muted-foreground">Career</span>
          </span>
        </Link>
        <div className="h-4 w-px bg-border hidden sm:block" />
        <span className="text-xs text-muted-foreground font-mono hidden sm:inline-block">
          PERSONALIZED ONBOARDING
        </span>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2.5">
          <div className="text-right">
            <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
              Step {currentStep} of {totalSteps}
            </div>
            <div className="text-xs font-medium text-foreground truncate max-w-[140px] sm:max-w-none">
              {stepLabel}
            </div>
          </div>
          <div className="w-16 sm:w-24 h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <ThemeToggle />
      </div>
    </header>
  );
}
