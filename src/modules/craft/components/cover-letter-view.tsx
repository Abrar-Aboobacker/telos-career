"use client";

import React, { useState } from "react";
import { Check, Copy, Download, FileText,Loader2, Sparkles } from "lucide-react";

import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";

import type { ParsedResume } from "../validators/resume.validator";

interface CoverLetterViewProps {
  resumeData: ParsedResume;
  targetRole: string;
}

export function CoverLetterView({ resumeData, targetRole: initialRole }: CoverLetterViewProps) {
  const [companyName, setCompanyName] = useState("");
  const [targetRole, setTargetRole] = useState(initialRole || "Full Stack AI Engineer");
  const [jobDescription, setJobDescription] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!companyName.trim()) return setError("Please provide the company name");
    if (!jobDescription.trim() || jobDescription.trim().length < 20) {
      return setError("Please provide a job description with at least 20 characters");
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/cover-letters/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName,
          targetRole,
          jobDescription,
          resumeData,
        }),
      });

      const data = (await res.json()) as { content?: string; error?: string };
      if (!res.ok || !data.content) {
        throw new Error(data.error || "Failed to generate cover letter");
      }

      setContent(data.content);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Generation failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!content) return;
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadTxt = () => {
    if (!content) return;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${companyName.replace(/\s+/g, "_") || "Cover_Letter"}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-4 min-h-0 overflow-hidden">
      {/* Left Form */}
      <div className="w-full lg:w-1/2 flex flex-col gap-3 overflow-y-auto pr-1">
        <div className="p-4 rounded-lg bg-card border border-border space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground font-mono">
            <FileText className="h-3.5 w-3.5 text-foreground" />
            <span>Target Role & Company Spec</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] text-muted-foreground font-mono">Company Name</label>
              <Input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Google, Stripe, Linear..."
                className="h-8 text-xs bg-background border-border text-foreground"
              />
            </div>
            <div>
              <label className="text-[11px] text-muted-foreground font-mono">Target Role</label>
              <Input
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="Staff AI Engineer"
                className="h-8 text-xs bg-background border-border text-foreground"
              />
            </div>
          </div>
          <div>
            <label className="text-[11px] text-muted-foreground font-mono">Job Description / Requirements</label>
            <textarea
              rows={8}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description or core technical qualifications here..."
              className="w-full text-xs p-2.5 rounded bg-background border border-border text-foreground resize-none focus:outline-none focus:ring-1 focus:ring-ring font-mono"
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full text-xs h-9 bg-primary text-primary-foreground hover:bg-primary/90 font-medium"
          >
            {loading ? (
              <>
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                Tailoring 3-Paragraph Letter with Gemini...
              </>
            ) : (
              <>
                <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                Generate Tailored Cover Letter
              </>
            )}
          </Button>

          {error && (
            <div className="p-2.5 rounded text-xs bg-destructive/10 border border-destructive/20 text-destructive font-mono">
              {error}
            </div>
          )}
        </div>
      </div>

      {/* Right Preview & Editor */}
      <div className="w-full lg:w-1/2 flex flex-col gap-2 min-h-0 bg-card border border-border rounded-lg p-4">
        <div className="flex items-center justify-between pb-2 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-foreground font-mono uppercase tracking-wider">
              Cover Letter Output
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground border border-border">
              3 PARAGRAPHS
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="outline"
              onClick={handleCopy}
              disabled={!content}
              className="h-7 text-xs bg-background border-border text-foreground hover:bg-muted"
            >
              {copied ? (
                <>
                  <Check className="mr-1 h-3 w-3 text-emerald-500" /> Copied
                </>
              ) : (
                <>
                  <Copy className="mr-1 h-3 w-3" /> Copy
                </>
              )}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleDownloadTxt}
              disabled={!content}
              className="h-7 text-xs bg-background border-border text-foreground hover:bg-muted"
            >
              <Download className="mr-1 h-3 w-3" /> Download .txt
            </Button>
          </div>
        </div>

        <textarea
          rows={16}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Generated 3-paragraph letter will appear here. You can freely edit or copy it."
          className="flex-1 w-full text-xs p-3.5 rounded bg-background border border-border text-foreground resize-none focus:outline-none focus:ring-1 focus:ring-ring font-sans leading-relaxed"
        />
      </div>
    </div>
  );
}

export default CoverLetterView;
