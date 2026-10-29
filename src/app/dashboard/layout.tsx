import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { UserRepository } from "@/modules/auth/repositories/user.repository";
import { DashboardHeader } from "@/modules/dashboard/components/header";
import { DashboardSidebar } from "@/modules/dashboard/components/sidebar";
import { verifyAccessToken, verifyRefreshToken } from "@/shared/lib/tokens";

export const instant = false;

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  const refreshToken = cookieStore.get("refreshToken")?.value;

  if (!accessToken && !refreshToken) {
    redirect("/login");
  }

  let userId: string | undefined;

  if (accessToken) {
    const payload = await verifyAccessToken(accessToken);
    if (payload?.userId) userId = payload.userId;
  }

  if (!userId && refreshToken) {
    const payload = await verifyRefreshToken(refreshToken);
    if (payload?.userId) userId = payload.userId;
  }

  if (!userId && !refreshToken) {
    redirect("/login");
  }

  let userData: { name?: string; email?: string; targetRole?: string } | undefined;

  if (userId) {
    const user = await UserRepository.findProfileById(userId);
    if (user) {
      userData = {
        name: user.name,
        email: user.email,
        targetRole: user.targetRole,
      };
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex transition-colors">
      <DashboardSidebar user={userData} />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardHeader />
        <main className="flex-1 p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
