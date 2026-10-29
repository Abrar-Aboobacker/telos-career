import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";

import { AuthService } from "@/modules/auth/services/auth.service";

export async function POST(req: NextRequest) {
  try {
    const rawRefreshToken = req.cookies.get("refreshToken")?.value;
    const result = await AuthService.refresh(rawRefreshToken);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Token refresh failed";
    return NextResponse.json({ error: message }, { status: 401 });
  }
}
