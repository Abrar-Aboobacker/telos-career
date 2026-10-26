import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/lib/models/user.model";
import { verifyRefreshToken, clearAuthCookies } from "@/lib/auth/tokens";

export async function POST(req: NextRequest) {
  try {
    const refreshToken = req.cookies.get("refreshToken")?.value;

    if (refreshToken) {
      const payload = await verifyRefreshToken(refreshToken);
      if (payload?.userId) {
        await connectDB();
        await User.findByIdAndUpdate(payload.userId, {
          $unset: { refreshTokenHash: 1 },
        });
      }
    }

    await clearAuthCookies();

    return NextResponse.json({ success: true, message: "Logged out successfully" });
  } catch (error) {
    console.error("Logout Error:", error);
    await clearAuthCookies();
    return NextResponse.json(
      { error: "Internal server error occurred during logout" },
      { status: 500 }
    );
  }
}
