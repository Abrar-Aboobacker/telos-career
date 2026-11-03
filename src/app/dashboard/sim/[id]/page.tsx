import React from "react";

import { InterviewStudio } from "@/components/sim/interview-studio";

interface SimStudioPageProps {
  params: Promise<{ id: string }>;
}

export default async function SimStudioPage({ params }: SimStudioPageProps) {
  const { id } = await params;

  return (
    <main className="h-screen w-full overflow-hidden bg-background text-foreground dark:bg-zinc-950">
      <InterviewStudio interviewId={id} />
    </main>
  );
}

