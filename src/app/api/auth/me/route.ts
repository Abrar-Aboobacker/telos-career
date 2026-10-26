import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/lib/models/user.model";
import { verifyAccessToken } from "@/lib/auth/tokens";

export async function GET(req: NextRequest) {
  try {
    const accessToken = req.cookies.get("accessToken")?.value;

    if (!accessToken) {
      return NextResponse.json(
        { error: "Unauthorized: No access token provided" },
        { status: 401 }
      );
    }

    const payload = await verifyAccessToken(accessToken);
    if (!payload?.userId) {
      return NextResponse.json(
        { error: "Unauthorized: Invalid or expired access token" },
        { status: 401 }
      );
    }

    await connectDB();

    const user = await User.findById(payload.userId).select("-passwordHash -refreshTokenHash");
    if (!user) {
      return NextResponse.json(
        { error: "User profile not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          targetRole: user.targetRole,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get Current User Error:", error);
    return NextResponse.json(
      { error: "Internal server error occurred retrieving profile" },
      { status: 500 }
    );
  }
}
