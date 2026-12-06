import React, { Suspense } from "react";
import { Loader2 } from "lucide-react";

import { InterviewStudio } from "@/components/sim/interview-studio";

interface SimStudioPageProps {
  params: Promise<{ id: string }>;
}

async function StudioContent({ params }: SimStudioPageProps) {
  const { id } = await params;
  return <InterviewStudio interviewId={id} />;
}

export default function SimStudioPage({ params }: SimStudioPageProps) {
  return (
    <main className="h-screen w-full overflow-hidden bg-background text-foreground dark:bg-zinc-950">
      <Suspense
        fallback={
          <div className="h-full w-full flex flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
            <span className="text-xs font-mono text-muted-foreground">Initializing Studio...</span>
          </div>
        }
      >
        <StudioContent params={params} />
      </Suspense>
    </main>
  );
}

