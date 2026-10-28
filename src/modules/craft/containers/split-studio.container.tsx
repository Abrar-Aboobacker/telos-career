"use client";

import React, { useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { ParsedResume } from "../validators/resume.validator";
import { EditorPane } from "../components/editor-pane";
import { CoverLetterView } from "../components/cover-letter-view";
import { ResumePDFDocument } from "../components/resume-pdf-document";
import { Button } from "@/shared/components/ui/button";
import { Download, Loader2, FileText, Mail } from "lucide-react";

const PDFViewer = dynamic(
  () => import("@react-pdf/renderer").then((mod) => mod.PDFViewer),
  {
    ssr: false,
    loading: () => (
      <div className="h-full flex items-center justify-center bg-zinc-900 rounded-lg border border-zinc-800">
        <Loader2 className="h-6 w-6 animate-spin text-zinc-400" />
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
            <h2 className="text-sm font-semibold tracking-tight text-zinc-100 flex items-center gap-2">
              TelosCraft Document Studio
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-300 font-medium">
                ATS COMPLIANT
              </span>
            </h2>
            <p className="text-[11px] text-zinc-400">
              Deterministic single-column resume studio & Google XYZ bullet quantifier.
            </p>
          </div>

          {/* Sub-view switcher tabs */}
          <div className="flex items-center rounded-lg bg-zinc-900 p-0.5 border border-zinc-800">
            <button
              onClick={() => setActiveTab("resume")}
              className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium font-mono transition-colors ${
                activeTab === "resume"
                  ? "bg-zinc-800 text-zinc-100 shadow-xs"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              ATS Resume
            </button>
            <button
              onClick={() => setActiveTab("cover_letter")}
              className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium font-mono transition-colors ${
                activeTab === "cover_letter"
                  ? "bg-zinc-800 text-zinc-100 shadow-xs"
                  : "text-zinc-400 hover:text-zinc-200"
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
                  className="h-8 text-xs font-medium bg-zinc-100 text-zinc-950 hover:bg-zinc-200"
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
              className="h-8 text-xs font-medium bg-zinc-100 text-zinc-950 opacity-60"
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
            <div className="h-full min-h-0 rounded-lg overflow-hidden border border-zinc-800 bg-zinc-900 shadow-sm">
              {isMounted ? (
                <PDFViewer width="100%" height="100%" showToolbar={false} className="border-0">
                  <ResumePDFDocument data={resumeData} />
                </PDFViewer>
              ) : (
                <div className="h-full flex items-center justify-center text-zinc-400">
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
