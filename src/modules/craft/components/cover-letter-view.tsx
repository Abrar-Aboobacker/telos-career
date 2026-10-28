"use client";

import React, { useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Sparkles, Copy, Download, Check, Loader2, FileText } from "lucide-react";
import { ParsedResume } from "../validators/resume.validator";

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
    if (!companyName.trim()) {
      setError("Please provide the company name");
      return;
    }
    if (!jobDescription.trim() || jobDescription.trim().length < 20) {
      setError("Please provide a job description with at least 20 characters");
      return;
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

      const data = await res.json();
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
        <div className="p-4 rounded-lg bg-zinc-900 border border-zinc-800 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400 font-mono">
            <FileText className="h-3.5 w-3.5 text-zinc-100" />
            <span>Target Role & Company Spec</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] text-zinc-400 font-mono">Company Name</label>
              <Input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Google, Stripe, Linear..."
                className="h-8 text-xs bg-zinc-950 border-zinc-800 text-zinc-100"
              />
            </div>
            <div>
              <label className="text-[11px] text-zinc-400 font-mono">Target Role</label>
              <Input
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="Staff AI Engineer"
                className="h-8 text-xs bg-zinc-950 border-zinc-800 text-zinc-100"
              />
            </div>
          </div>
          <div>
            <label className="text-[11px] text-zinc-400 font-mono">Job Description / Requirements</label>
            <textarea
              rows={8}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description or core technical qualifications here..."
              className="w-full text-xs p-2.5 rounded bg-zinc-950 border border-zinc-800 text-zinc-100 resize-none focus:outline-none focus:border-zinc-600 font-mono"
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full text-xs h-9 bg-zinc-100 text-zinc-950 hover:bg-zinc-200 font-medium"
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
            <div className="p-2.5 rounded text-xs bg-rose-950/40 border border-rose-900/60 text-rose-300 font-mono">
              {error}
            </div>
          )}
        </div>
      </div>

      {/* Right Preview & Editor */}
      <div className="w-full lg:w-1/2 flex flex-col gap-2 min-h-0 bg-zinc-900 border border-zinc-800 rounded-lg p-4">
        <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-zinc-100 font-mono uppercase tracking-wider">
              Cover Letter Output
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
              3 PARAGRAPHS
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="outline"
              onClick={handleCopy}
              disabled={!content}
              className="h-7 text-xs bg-zinc-950 border-zinc-800 text-zinc-200 hover:text-zinc-100"
            >
              {copied ? (
                <>
                  <Check className="mr-1 h-3 w-3 text-emerald-400" /> Copied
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
              className="h-7 text-xs bg-zinc-950 border-zinc-800 text-zinc-200 hover:text-zinc-100"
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
          className="flex-1 w-full text-xs p-3.5 rounded bg-zinc-950 border border-zinc-800 text-zinc-100 resize-none focus:outline-none focus:border-zinc-700 font-sans leading-relaxed"
        />
      </div>
    </div>
  );
}

export default CoverLetterView;
