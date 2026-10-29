"use client";

import React, { useState } from "react";
import { CheckCircle2,Loader2, UploadCloud } from "lucide-react";

import type { ParsedResume } from "../validators/resume.validator";

interface ResumeUploadZoneProps {
  onParsed: (resume: ParsedResume) => void;
  targetRole: string;
}

export function ResumeUploadZone({ onParsed, targetRole }: ResumeUploadZoneProps) {
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF files are supported");
      return;
    }

    setLoading(true);
    setError(null);
    setStatusMsg("Extracting ASCII text from PDF...");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const parseRawRes = await fetch("/api/resumes/parse-raw", {
        method: "POST",
        body: formData,
      });

      const parseRawData = (await parseRawRes.json()) as {
        rawText?: string;
        error?: string;
      };
      if (!parseRawRes.ok || !parseRawData.rawText) {
        throw new Error(parseRawData.error || "Failed to extract text from PDF");
      }

      setStatusMsg("Normalizing into deterministic ATS schema with Gemini...");

      const structureRes = await fetch("/api/resumes/structure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawText: parseRawData.rawText,
          targetRole,
        }),
      });

      const structureData = (await structureRes.json()) as {
        resume?: ParsedResume & {
          parsedData?: {
            skills?: string[];
            experience?: ParsedResume["experience"];
            education?: ParsedResume["education"];
          };
        };
        error?: string;
      };
      if (!structureRes.ok || !structureData.resume) {
        throw new Error(structureData.error || "Failed to structure resume data");
      }

      const structured = structureData.resume;
      onParsed({
        personalInfo: structured.personalInfo || { name: "", email: "" },
        skills: structured.parsedData?.skills || [],
        categorizedSkills: structured.categorizedSkills,
        experience: structured.parsedData?.experience || [],
        projects: structured.projects || [],
        education: structured.parsedData?.education || [],
      });

      setStatusMsg("Resume successfully ingested!");
      setTimeout(() => setStatusMsg(null), 3000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error processing upload";
      setError(msg);
    } finally {
      setLoading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="p-3.5 rounded-lg bg-card border border-border space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[11px] font-semibold text-foreground font-mono uppercase tracking-wider block">
            Ingest Existing PDF Resume
          </span>
          <span className="text-[10px] text-muted-foreground">
            Upload up to 5MB PDF to auto-populate fields with zero hallucination.
          </span>
        </div>
        <label className="cursor-pointer">
          <input
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            disabled={loading}
            onChange={handleFileUpload}
          />
          <span className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded bg-primary text-primary-foreground hover:bg-primary/90 text-[11px] font-medium font-mono cursor-pointer transition-colors">
            {loading ? (
              <>
                <Loader2 className="h-3 w-3 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <UploadCloud className="h-3.5 w-3.5" />
                Upload PDF
              </>
            )}
          </span>
        </label>
      </div>

      {statusMsg && (
        <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 pt-1">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {statusMsg}
        </div>
      )}

      {error && (
        <div className="text-[11px] font-mono text-destructive p-2 rounded bg-destructive/10 border border-destructive/20">
          {error}
        </div>
      )}
    </div>
  );
}
