"use client";

import React, { useState, useSyncExternalStore } from "react";
import { Download, FileText, Loader2, Mail } from "lucide-react";
import dynamic from "next/dynamic";

import { Button } from "@/shared/components/ui/button";

import { CoverLetterView } from "../components/cover-letter-view";
import { EditorPane } from "../components/editor-pane";
import { ResumePDFDocument } from "../components/resume-pdf-document";
import type { ParsedResume } from "../validators/resume.validator";

const PDFViewer = dynamic(
  () => import("@react-pdf/renderer").then((mod) => mod.PDFViewer),
  {
    ssr: false,
    loading: () => (
      <div className="h-full flex items-center justify-center bg-card rounded-lg border border-border">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    ),
  }
);

const PDFDownloadLink = dynamic(
  () => import("@react-pdf/renderer").then((mod) => mod.PDFDownloadLink),
  { ssr: false }
);

const emptySubscribe = () => () => {};

interface SplitStudioProps {
  initialData: ParsedResume;
  targetRole: string;
}

export function SplitStudioContainer({ initialData, targetRole }: SplitStudioProps) {
  const [activeTab, setActiveTab] = useState<"resume" | "cover_letter">("resume");
  const [resumeData, setResumeData] = useState<ParsedResume>(initialData);
  const isMounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  return (
    <div className="h-[calc(100vh-5.5rem)] flex flex-col gap-3">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-4">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-foreground flex items-center gap-2">
              Resume & Cover Letter Studio
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted border border-border text-muted-foreground font-medium">
                ATS OPTIMIZED
              </span>
            </h2>
            <p className="text-[11px] text-muted-foreground">
              Build and optimize your ATS-ready resume and tailored cover letters with Google XYZ quantification.
            </p>
          </div>

          {/* Sub-view switcher tabs */}
          <div className="flex items-center rounded-lg bg-muted p-0.5 border border-border">
            <button
              onClick={() => setActiveTab("resume")}
              className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium font-mono transition-colors ${
                activeTab === "resume"
                  ? "bg-background text-foreground shadow-xs border border-border/50"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              ATS Resume
            </button>
            <button
              onClick={() => setActiveTab("cover_letter")}
              className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium font-mono transition-colors ${
                activeTab === "cover_letter"
                  ? "bg-background text-foreground shadow-xs border border-border/50"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Mail className="h-3.5 w-3.5" />
              Cover Letter
            </button>
          </div>
        </div>

        {activeTab === "resume" && (
          isMounted ? (
            <PDFDownloadLink
              document={<ResumePDFDocument data={resumeData} />}
              fileName={`${(resumeData.personalInfo.name || "Resume").replace(/\s+/g, "_")}_CV.pdf`}
            >
              {({ loading }: { loading: boolean }) => (
                <Button
                  size="sm"
                  disabled={loading}
                  className="h-8 text-xs font-medium bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Download className="mr-1.5 h-3.5 w-3.5" />
                      Download PDF
                    </>
                  )}
                </Button>
              )}
            </PDFDownloadLink>
          ) : (
            <Button
              size="sm"
              disabled
              className="h-8 text-xs font-medium bg-primary text-primary-foreground opacity-60"
            >
              <Download className="mr-1.5 h-3.5 w-3.5" />
              Download PDF
            </Button>
          )
        )}
      </div>

      {/* Main Workspace */}
      <div className="flex-1 min-h-0">
        {activeTab === "resume" ? (
          <div className="h-full grid grid-cols-1 lg:grid-cols-2 gap-4 min-h-0">
            {/* Left: Form Editor Pane */}
            <div className="h-full min-h-0 overflow-hidden">
              <EditorPane
                data={resumeData}
                onChange={setResumeData}
                targetRole={targetRole}
              />
            </div>

            {/* Right: Live ATS PDF Canvas Preview */}
            <div className="h-full min-h-0 rounded-lg overflow-hidden border border-border bg-card shadow-sm">
              {isMounted ? (
                <PDFViewer width="100%" height="100%" showToolbar={false} className="border-0">
                  <ResumePDFDocument data={resumeData} />
                </PDFViewer>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="h-full min-h-0">
            <CoverLetterView resumeData={resumeData} targetRole={targetRole} />
          </div>
        )}
      </div>
    </div>
  );
}

export default SplitStudioContainer;
