"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { ParsedResume } from "../validators/resume.validator";
import { EditorPane } from "../components/editor-pane";
import { Button } from "@/shared/components/ui/button";
import { Download, Loader2 } from "lucide-react";

// Dynamically import PDFViewer and PDFDownloadLink with SSR false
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

const ResumePDFDocument = dynamic(
  () => import("../components/resume-pdf-document").then((mod) => mod.ResumePDFDocument),
  { ssr: false }
);

interface SplitStudioProps {
  initialData: ParsedResume;
  targetRole: string;
}

export function SplitStudioContainer({ initialData, targetRole }: SplitStudioProps) {
  const [resumeData, setResumeData] = useState<ParsedResume>(initialData);

  return (
    <div className="h-[calc(100vh-5.5rem)] flex flex-col gap-3">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-foreground flex items-center gap-2">
            TelosCraft Studio
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 font-medium">
              ATS COMPLIANT
            </span>
          </h2>
          <p className="text-[11px] text-muted-foreground">
            Edit structured fields on the left; preview and download live ATS-parsable A4 PDF on the right.
          </p>
        </div>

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
      </div>

      {/* 50 / 50 Split Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 min-h-0">
        {/* Left: Editor Pane */}
        <div className="h-full min-h-0 overflow-hidden">
          <EditorPane data={resumeData} onChange={setResumeData} targetRole={targetRole} />
        </div>

        {/* Right: Live PDF Canvas Preview */}
        <div className="h-full min-h-0 rounded-lg overflow-hidden border border-border bg-card shadow-sm">
          <PDFViewer width="100%" height="100%" showToolbar={false} className="border-0">
            <ResumePDFDocument data={resumeData} />
          </PDFViewer>
        </div>
      </div>
    </div>
  );
}

export default SplitStudioContainer;
