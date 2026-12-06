"use client";

import React, { useState } from "react";
import { ArrowLeft, ArrowRight, FileText, Loader2 } from "lucide-react";

import { Button } from "@/shared/components/ui/button";

import type { ParsedResumeInfo } from "./resume-upload-card";
import { ResumeUploadCard } from "./resume-upload-card";

interface ProfessionalResumeStepProps {
  onComplete: (data: {
    targetRole: string;
    experienceLevel: "1-3yrs" | "3-5yrs" | "5+yrs";
    resumeId?: string;
  }) => void;
  onBack: () => void;
  isSubmitting: boolean;
}

export function ProfessionalResumeStep({
  onComplete,
  onBack,
  isSubmitting,
}: ProfessionalResumeStepProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsedResume, setParsedResume] = useState<ParsedResumeInfo | null>(null);
  const [targetRole, setTargetRole] = useState("");
  const [experienceLevel, setExperienceLevel] = useState<"1-3yrs" | "3-5yrs" | "5+yrs">("1-3yrs");
  const [manualMode, setManualMode] = useState(false);

  const handleFileUpload = async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Please upload a PDF format resume");
      return;
    }

    try {
      setError(null);
      setIsUploading(true);
      const formData = new FormData();
      formData.append("file", file);

      const parseRes = await fetch("/api/resumes/parse-raw", { method: "POST", body: formData });
      const parseJson = (await parseRes.json()) as { rawText?: string; error?: string };
      if (!parseRes.ok || parseJson.error || !parseJson.rawText) {
        throw new Error(parseJson.error || "Failed to extract text from PDF");
      }

      const structRes = await fetch("/api/resumes/structure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText: parseJson.rawText, targetRole: targetRole || "Senior Software Engineer" }),
      });
      const structJson = (await structRes.json()) as {
        resume?: {
          id?: string;
          targetRole?: string;
          personalInfo?: { name?: string };
          categorizedSkills?: Record<string, string[]>;
        };
        error?: string;
      };
      if (!structRes.ok || structJson.error || !structJson.resume) {
        throw new Error(structJson.error || "Failed to structure resume");
      }

      const resumeData = structJson.resume;
      setParsedResume({
        id: resumeData.id,
        name: resumeData.personalInfo?.name,
        detectedRole: resumeData.targetRole,
        skills: Object.values(resumeData.categorizedSkills || {}).flat(),
      });
      setTargetRole(resumeData.targetRole || "Senior Software Engineer");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error processing resume");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = () => {
    if (!targetRole.trim()) return;
    onComplete({
      targetRole: targetRole.trim(),
      experienceLevel,
      resumeId: parsedResume?.id,
    });
  };

  return (
    <div className="w-full max-w-xl mx-auto space-y-6">
      <div className="text-center space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Professional Background Ingestion
        </h1>
        <p className="text-xs text-muted-foreground">
          Upload your resume for automated skill extraction and instant ATS benchmarking.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg text-xs bg-rose-500/10 border border-rose-500/20 text-rose-500">
          {error}
        </div>
      )}

      <ResumeUploadCard
        parsedResume={parsedResume}
        isUploading={isUploading}
        onFileUpload={(file) => void handleFileUpload(file)}
        onSkip={() => setManualMode(true)}
      />

      {(parsedResume || manualMode) && (
        <div className="space-y-3 pt-2 border-t border-border">
          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground">Target Career Role</label>
            <input
              type="text"
              placeholder="e.g. Senior Distributed Systems Engineer"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-border bg-background text-foreground text-sm font-medium focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground">Experience Level</label>
            <div className="grid grid-cols-3 gap-2">
              {(["1-3yrs", "3-5yrs", "5+yrs"] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setExperienceLevel(lvl)}
                  className={`h-9 rounded-lg border text-xs font-mono font-medium transition-all ${
                    experienceLevel === lvl
                      ? "border-emerald-500 bg-emerald-500/10 text-emerald-400"
                      : "border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between pt-4 border-t border-border">
        <Button variant="ghost" size="sm" onClick={onBack} disabled={isSubmitting} className="text-xs flex items-center gap-1.5">
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back</span>
        </Button>

        {(parsedResume || manualMode) && (
          <Button
            size="sm"
            disabled={!targetRole.trim() || isSubmitting}
            onClick={handleSubmit}
            className="text-xs font-mono font-medium flex items-center gap-2"
          >
            {isSubmitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FileText className="h-3.5 w-3.5 text-emerald-400" />
            )}
            <span>Confirm & Enter Dashboard</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
    </div>
  );
}
