import React, { Suspense } from "react";
import { Loader2 } from "lucide-react";

import { ReportView } from "@/components/sim/report-view";

interface ReportPageProps {
  params: Promise<{ id: string }>;
}

async function ReportContent({ params }: ReportPageProps) {
  const { id } = await params;
  return <ReportView interviewId={id} />;
}

export default function SimReportPage({ params }: ReportPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background text-foreground dark:bg-zinc-950 p-6">
          <Loader2 className="h-9 w-9 animate-spin text-emerald-500 mb-3" />
          <span className="text-sm font-semibold tracking-tight text-foreground font-mono">
            Loading Report...
          </span>
        </div>
      }
    >
      <ReportContent params={params} />
    </Suspense>
  );
}

