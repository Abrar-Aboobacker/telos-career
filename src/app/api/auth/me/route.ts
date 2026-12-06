import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";

import { UserRepository } from "@/modules/auth/repositories/user.repository";
import { verifyAccessToken } from "@/shared/lib/tokens";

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

    const user = await UserRepository.findProfileById(payload.userId);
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
    const message = error instanceof Error ? error.message : "Error retrieving user profile";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
