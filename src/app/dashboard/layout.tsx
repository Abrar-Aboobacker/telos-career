import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyAccessToken, verifyRefreshToken } from "@/lib/auth/tokens";
import connectDB from "@/lib/db";
import User from "@/lib/models/user.model";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { DashboardHeader } from "@/components/dashboard/header";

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

  let userData: { name?: string; email?: string; targetRole?: string } | undefined;
  let userId: string | undefined;

  if (accessToken) {
    const payload = await verifyAccessToken(accessToken);
    if (payload?.userId) {
      userId = payload.userId;
    }
  }

  if (!userId && refreshToken) {
    const payload = await verifyRefreshToken(refreshToken);
    if (payload?.userId) {
      userId = payload.userId;
    }
  }

  if (!userId && !refreshToken) {
    redirect("/login");
  }

  if (userId) {
    try {
      await connectDB();
      const user = await User.findById(userId).select("name email targetRole").lean();
      if (user) {
        userData = {
          name: user.name,
          email: user.email,
          targetRole: user.targetRole,
        };
      }
    } catch (e) {
      console.error("Dashboard layout user fetch error:", e);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex">
      <DashboardSidebar user={userData} />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardHeader />
        <main className="flex-1 p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
