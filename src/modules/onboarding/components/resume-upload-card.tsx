"use client";

import React, { useRef } from "react";
import { CheckCircle2, Loader2, UploadCloud } from "lucide-react";

export interface ParsedResumeInfo {
  id?: string;
  name?: string;
  detectedRole?: string;
  skills?: string[];
}

interface ResumeUploadCardProps {
  parsedResume: ParsedResumeInfo | null;
  isUploading: boolean;
  onFileUpload: (file: File) => void;
  onSkip: () => void;
}

export function ResumeUploadCard({
  parsedResume,
  isUploading,
  onFileUpload,
  onSkip,
}: ResumeUploadCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) onFileUpload(file);
  };

  if (parsedResume) {
    return (
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.03] p-4 space-y-2">
        <div className="flex items-center gap-2 text-emerald-500 text-xs font-semibold">
          <CheckCircle2 className="h-4 w-4" />
          <span>Resume Processed Successfully</span>
        </div>
        <p className="text-xs text-muted-foreground">
          Profile extracted for: <strong className="text-foreground">{parsedResume.name || "Candidate"}</strong>
        </p>
        {parsedResume.skills && parsedResume.skills.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-1">
            {parsedResume.skills.slice(0, 10).map((s) => (
              <span key={s} className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted text-foreground border border-border">
                {s}
              </span>
            ))}
            {parsedResume.skills.length > 10 && (
              <span className="text-[10px] font-mono text-muted-foreground px-1 self-center">
                +{parsedResume.skills.length - 10} more
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed border-border hover:border-emerald-500/60 rounded-xl p-8 text-center cursor-pointer transition-all bg-card/60 hover:bg-emerald-500/[0.02]"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFileUpload(file);
          }}
        />
        {isUploading ? (
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
            <span className="text-xs font-mono text-foreground font-medium">
              Extracting Skills & Experience...
            </span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center text-muted-foreground">
              <UploadCloud className="h-5 w-5" />
            </div>
            <div>
              <span className="text-sm font-semibold text-foreground">Click to upload or drag & drop</span>
              <p className="text-xs text-muted-foreground mt-0.5">PDF format up to 5MB</p>
            </div>
          </div>
        )}
      </div>

      <div className="text-center">
        <button
          type="button"
          onClick={onSkip}
          className="text-xs text-muted-foreground hover:text-foreground underline font-mono"
        >
          Skip resume upload for now and enter details manually
        </button>
      </div>
    </div>
  );
}

