"use client";

import React, { useState } from "react";
import { UploadCloud, Loader2, CheckCircle2 } from "lucide-react";
import { ParsedResume } from "../validators/resume.validator";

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

      const parseRawData = await parseRawRes.json();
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

      const structureData = await structureRes.json();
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
    <div className="p-3.5 rounded-lg bg-zinc-900 border border-zinc-800 space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[11px] font-semibold text-zinc-100 font-mono uppercase tracking-wider block">
            Ingest Existing PDF Resume
          </span>
          <span className="text-[10px] text-zinc-400">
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
          <span className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded bg-zinc-100 text-zinc-950 hover:bg-zinc-200 text-[11px] font-medium font-mono cursor-pointer transition-colors">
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
        <div className="text-[11px] font-mono text-emerald-400 flex items-center gap-1.5 pt-1">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {statusMsg}
        </div>
      )}

      {error && (
        <div className="text-[11px] font-mono text-rose-400 p-2 rounded bg-rose-950/30 border border-rose-900/50">
          {error}
        </div>
      )}
    </div>
  );
}
