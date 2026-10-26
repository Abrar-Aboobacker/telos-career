import { cookies } from "next/headers";
import { verifyAccessToken, verifyRefreshToken } from "@/shared/lib/tokens";
import { DashboardService } from "../services/dashboard.service";
import { TelemetryStrip } from "../components/telemetry-strip";
import { ModuleLaunchers } from "../components/module-launchers";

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
      <ModuleLaunchers />
    </div>
  );
}
