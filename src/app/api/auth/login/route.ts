import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";

import { AuthService } from "@/modules/auth/services/auth.service";
import { loginSchema } from "@/modules/auth/validators/auth.validator";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as unknown;
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input data" },
        { status: 400 }
      );
    }

    const user = await AuthService.login(parsed.data);
    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Authentication failed";
    const status = message.includes("Invalid email or password") ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
