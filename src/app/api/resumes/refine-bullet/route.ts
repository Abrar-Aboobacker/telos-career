import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";

import { enforceRateLimit } from "@/lib/middleware/rate-limit";
import { refineBulletWithXYZ } from "@/modules/craft/services/gemini.service";
import { bulletInputSchema } from "@/modules/craft/validators/bullet.validator";
import { verifyAccessToken, verifyRefreshToken } from "@/shared/lib/tokens";

export async function POST(req: NextRequest) {
  try {
    const accessToken = req.cookies.get("accessToken")?.value;
    const refreshToken = req.cookies.get("refreshToken")?.value;

    let userId: string | undefined;

    if (accessToken) {
      const accessPayload = await verifyAccessToken(accessToken);
      if (accessPayload?.userId) userId = accessPayload.userId;
    }

    if (!userId && refreshToken) {
      const refreshPayload = await verifyRefreshToken(refreshToken);
      if (refreshPayload?.userId) userId = refreshPayload.userId;
    }

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized: Active session required" },
        { status: 401 }
      );
    }

    const rateLimitError = enforceRateLimit(req, userId);
    if (rateLimitError) return rateLimitError;

    const body = (await req.json()) as unknown;
    const parsed = bulletInputSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input data" },
        { status: 400 }
      );
    }

    const refined = await refineBulletWithXYZ(parsed.data);

    return NextResponse.json(
      {
        analysis: refined.analysis,
        suggestions: refined.suggestions,
        data: refined,
        success: true,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Refine Bullet Route Error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to refine bullet point";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
