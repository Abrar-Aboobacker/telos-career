import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";

import { AuthService } from "@/modules/auth/services/auth.service";

export async function POST(req: NextRequest) {
  try {
    const rawRefreshToken = req.cookies.get("refreshToken")?.value;
    await AuthService.logout(rawRefreshToken);
    return NextResponse.json({ success: true, message: "Logged out successfully" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Logout failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
