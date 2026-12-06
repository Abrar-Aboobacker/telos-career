import { Suspense } from "react";

import { DashboardOverviewContainer } from "@/modules/dashboard/containers/dashboard-overview.container";

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 max-w-6xl animate-pulse">
          <div className="h-28 rounded-lg bg-card/60 border border-border" />
          <div className="h-44 rounded-lg bg-card/60 border border-border" />
        </div>
      }
    >
      <DashboardOverviewContainer />
    </Suspense>
  );
}
