import React from "react";

import { ReportView } from "@/components/sim/report-view";

interface ReportPageProps {
  params: Promise<{ id: string }>;
}

export default async function SimReportPage({ params }: ReportPageProps) {
  const { id } = await params;

  return <ReportView interviewId={id} />;
}

