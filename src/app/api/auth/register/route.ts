import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";

import { AuthService } from "@/modules/auth/services/auth.service";
import { registerSchema } from "@/modules/auth/validators/auth.validator";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as unknown;
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input data" },
        { status: 400 }
      );
    }

    const user = await AuthService.register(parsed.data);
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Registration failed";
    const status = message.includes("already exists") ? 400 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
