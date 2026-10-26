import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import User from "@/lib/models/user.model";
import {
  verifyRefreshToken,
  signAccessToken,
  signRefreshToken,
  setAuthCookies,
  clearAuthCookies,
} from "@/lib/auth/tokens";

export async function POST(req: NextRequest) {
  try {
    const refreshToken = req.cookies.get("refreshToken")?.value;

    if (!refreshToken) {
      return NextResponse.json(
        { error: "Refresh token is missing" },
        { status: 401 }
      );
    }

    const payload = await verifyRefreshToken(refreshToken);
    if (!payload?.userId) {
      await clearAuthCookies();
      return NextResponse.json(
        { error: "Invalid or expired refresh token" },
        { status: 401 }
      );
    }

    await connectDB();

    const user = await User.findById(payload.userId);
    if (!user || !user.refreshTokenHash) {
      await clearAuthCookies();
      return NextResponse.json(
        { error: "User or session not found" },
        { status: 401 }
      );
    }

    const isTokenMatch = await bcrypt.compare(
      refreshToken,
      user.refreshTokenHash
    );

    if (!isTokenMatch) {
      user.refreshTokenHash = undefined;
      await user.save();
      await clearAuthCookies();
      return NextResponse.json(
        { error: "Refresh token mismatch or revoked" },
        { status: 401 }
      );
    }

    const newAccessToken = await signAccessToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    const newRefreshToken = await signRefreshToken({
      userId: user._id.toString(),
    });

    user.refreshTokenHash = await bcrypt.hash(newRefreshToken, 10);
    await user.save();

    await setAuthCookies(newAccessToken, newRefreshToken);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Refresh Token Error:", error);
    return NextResponse.json(
      { error: "Internal server error occurred during token refresh" },
      { status: 500 }
    );
  }
}
