import { NextRequest, NextResponse } from "next/server";
import { loginSchema } from "@/modules/auth/validators/auth.validator";
import { AuthService } from "@/modules/auth/services/auth.service";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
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
