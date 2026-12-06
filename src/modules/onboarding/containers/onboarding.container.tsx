"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

import { CareerQuizStep } from "../components/career-quiz-step";
import { CareerRecommendationStep } from "../components/career-recommendation-step";
import { OnboardingHeader } from "../components/onboarding-header";
import { PersonaSelector } from "../components/persona-selector";
import { ProfessionalResumeStep } from "../components/professional-resume-step";
import type {
  CareerQuizAnswers,
  CareerRecommendation,
  CompleteOnboardingInput,
} from "../validators/onboarding.validator";

type OnboardingStep =
  | "select_persona"
  | "student_quiz"
  | "student_recommendation"
  | "professional_resume";

export function OnboardingContainer() {
  const router = useRouter();
  const [step, setStep] = useState<OnboardingStep>("select_persona");
  const [persona, setPersona] = useState<"student" | "professional" | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<CareerQuizAnswers | null>(null);
  const [recommendation, setRecommendation] = useState<CareerRecommendation | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleContinuePersona = () => {
    if (persona === "student") {
      setStep("student_quiz");
    } else if (persona === "professional") {
      setStep("professional_resume");
    }
  };

  const handleCompleteQuiz = async (answers: CareerQuizAnswers) => {
    setQuizAnswers(answers);
    setIsAnalyzing(true);
    setError(null);

    try {
      const res = await fetch("/api/onboarding/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(answers),
      });
      const data = (await res.json()) as CareerRecommendation & { error?: string };
      if (!res.ok || data.error) throw new Error(data.error || "Failed to evaluate career match");

      setRecommendation(data);
      setStep("student_recommendation");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error analyzing profile");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCompleteOnboarding = async (payload: CompleteOnboardingInput) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/onboarding/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { error?: string; success?: boolean };
      if (!res.ok || json.error) throw new Error(json.error || "Failed to complete onboarding");

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error finalizing setup");
      setIsSubmitting(false);
    }
  };

  const getStepProgress = () => {
    switch (step) {
      case "select_persona":
        return { num: 1, total: 3, label: "Persona Selection" };
      case "student_quiz":
        return { num: 2, total: 3, label: "Find My Career Diagnostic" };
      case "student_recommendation":
        return { num: 3, total: 3, label: "Career & Roadmap Confirmation" };
      case "professional_resume":
        return { num: 2, total: 2, label: "Resume & Profile Ingestion" };
    }
  };

  const progress = getStepProgress();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col transition-colors">
      <OnboardingHeader
        currentStep={progress.num}
        totalSteps={progress.total}
        stepLabel={progress.label}
      />

      <main className="flex-1 flex flex-col justify-center px-4 sm:px-6 py-10 max-w-4xl mx-auto w-full">
        {error && (
          <div className="mb-6 p-3 rounded-lg text-xs bg-rose-500/10 border border-rose-500/20 text-rose-500 text-center font-mono">
            {error}
          </div>
        )}

        {step === "select_persona" && (
          <PersonaSelector
            selectedPersona={persona}
            onSelectPersona={(p) => setPersona(p)}
            onContinue={handleContinuePersona}
          />
        )}

        {step === "student_quiz" && (
          <CareerQuizStep
            onCompleteQuiz={(answers) => void handleCompleteQuiz(answers)}
            onDirectRoleSelect={(role) =>
              void handleCompleteOnboarding({
                persona: "student",
                targetRole: role,
                experienceLevel: "fresher",
              })
            }
            onBack={() => setStep("select_persona")}
            isAnalyzing={isAnalyzing}
          />
        )}

        {step === "student_recommendation" && recommendation && (
          <CareerRecommendationStep
            recommendation={recommendation}
            onConfirm={(confirmedRole) =>
              void handleCompleteOnboarding({
                persona: "student",
                targetRole: confirmedRole,
                experienceLevel: "fresher",
                discoveryAnswers: (quizAnswers as Record<string, string>) || {},
              })
            }
            onRetake={() => setStep("student_quiz")}
            isSubmitting={isSubmitting}
          />
        )}

        {step === "professional_resume" && (
          <ProfessionalResumeStep
            onComplete={(data) =>
              void handleCompleteOnboarding({
                persona: "professional",
                targetRole: data.targetRole,
                experienceLevel: data.experienceLevel,
                resumeId: data.resumeId,
              })
            }
            onBack={() => setStep("select_persona")}
            isSubmitting={isSubmitting}
          />
        )}
      </main>
    </div>
  );
}

export default OnboardingContainer;
