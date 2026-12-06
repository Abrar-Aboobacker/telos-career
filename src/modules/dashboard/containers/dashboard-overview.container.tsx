import { cookies } from "next/headers";

import { verifyAccessToken, verifyRefreshToken } from "@/shared/lib/tokens";

import { ActiveSprintWidget } from "../components/active-sprint-widget";
import { ModuleLaunchers } from "../components/module-launchers";
import { TelemetryStrip } from "../components/telemetry-strip";
import { DashboardService } from "../services/dashboard.service";

export async function DashboardOverviewContainer() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  const refreshToken = cookieStore.get("refreshToken")?.value;

  let userId: string | undefined;

  if (accessToken) {
    const payload = await verifyAccessToken(accessToken);
    if (payload?.userId) userId = payload.userId;
  }
  if (!userId && refreshToken) {
    const payload = await verifyRefreshToken(refreshToken);
    if (payload?.userId) userId = payload.userId;
  }

  const telemetry = userId ? await DashboardService.getOverview(userId) : null;

  return (
    <div className="space-y-6 max-w-6xl">
      <TelemetryStrip telemetry={telemetry} />
      <ActiveSprintWidget
        activeSprint={telemetry?.activeSprint ?? null}
        targetRole={telemetry?.targetRole}
      />
      <ModuleLaunchers />
    </div>
  );
}

export default DashboardOverviewContainer;
