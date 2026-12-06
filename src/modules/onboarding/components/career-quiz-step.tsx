"use client";

import React, { useState } from "react";
import { ArrowLeft, ArrowRight, Compass, Loader2, Sparkles } from "lucide-react";

import { Button } from "@/shared/components/ui/button";

import type { CareerQuizAnswers } from "../validators/onboarding.validator";
import { DirectRolePicker } from "./direct-role-picker";
import { QUIZ_QUESTIONS } from "./quiz-questions.data";

interface CareerQuizStepProps {
  onCompleteQuiz: (answers: CareerQuizAnswers) => void;
  onDirectRoleSelect: (role: string) => void;
  onBack: () => void;
  isAnalyzing: boolean;
}

export function CareerQuizStep({
  onCompleteQuiz,
  onDirectRoleSelect,
  onBack,
  isAnalyzing,
}: CareerQuizStepProps) {
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Partial<CareerQuizAnswers>>({});
  const [showDirectRoleInput, setShowDirectRoleInput] = useState(false);

  const currentQ = QUIZ_QUESTIONS[currentQuestionIdx];
  const selectedAnswer = answers[currentQ.id];

  const handleSelectOption = (value: string) => {
    setAnswers((prev) => ({ ...prev, [currentQ.id]: value }));
  };

  const handleNext = () => {
    if (currentQuestionIdx < QUIZ_QUESTIONS.length - 1) {
      setCurrentQuestionIdx((prev) => prev + 1);
    } else {
      if (answers.q1 && answers.q2 && answers.q3 && answers.q4 && answers.q5) {
        onCompleteQuiz(answers as CareerQuizAnswers);
      }
    }
  };

  const handlePrev = () => {
    if (currentQuestionIdx > 0) {
      setCurrentQuestionIdx((prev) => prev - 1);
    } else {
      onBack();
    }
  };

  if (showDirectRoleInput) {
    return (
      <DirectRolePicker
        onConfirmRole={onDirectRoleSelect}
        onSwitchToQuiz={() => setShowDirectRoleInput(false)}
      />
    );
  }

  return (
    <div className="w-full max-w-xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-mono uppercase text-muted-foreground tracking-wider">
          Diagnostic Question {currentQuestionIdx + 1} of {QUIZ_QUESTIONS.length}
        </span>
        <button
          type="button"
          onClick={() => setShowDirectRoleInput(true)}
          className="text-xs text-emerald-500 hover:underline font-mono inline-flex items-center gap-1"
        >
          <Compass className="h-3.5 w-3.5" />
          I already know my role
        </button>
      </div>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">{currentQ.title}</h2>
        <p className="text-xs text-muted-foreground leading-relaxed">{currentQ.description}</p>

        <div className="space-y-2 pt-2">
          {currentQ.options.map((opt) => {
            const isSelected = selectedAnswer === opt.value;
            return (
              <div
                key={opt.value}
                onClick={() => handleSelectOption(opt.value)}
                className={`cursor-pointer rounded-lg border p-3.5 transition-all text-xs font-medium ${
                  isSelected
                    ? "border-emerald-500 bg-emerald-500/10 text-foreground ring-1 ring-emerald-500/30"
                    : "border-border bg-card hover:bg-muted/40 text-muted-foreground hover:text-foreground"
                }`}
              >
                {opt.label}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-border">
        <Button variant="ghost" size="sm" onClick={handlePrev} className="text-xs flex items-center gap-1.5">
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back</span>
        </Button>

        <Button
          size="sm"
          disabled={!selectedAnswer || isAnalyzing}
          onClick={handleNext}
          className="text-xs font-mono font-medium flex items-center gap-1.5"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Analyzing Match...</span>
            </>
          ) : currentQuestionIdx === QUIZ_QUESTIONS.length - 1 ? (
            <>
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              <span>Discover My Career Track</span>
            </>
          ) : (
            <>
              <span>Next</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
