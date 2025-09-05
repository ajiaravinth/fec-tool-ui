import { NextRequest, NextResponse } from "next/server";
import { createUser, getUserRoles } from "@/lib/auth";
import { getSession } from "@/lib/session";
import { findUserByEmail } from "@/lib/auth";
import { registerSchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.parse(body);

    const existing = await findUserByEmail(parsed.email);
    if (existing) {
      return NextResponse.json(
        { error: "Email already in use" },
        { status: 409 }
      );
    }

    const user = await createUser(
      parsed.email,
      parsed.password ?? "admin@123",
      parsed.displayName
    );

    const roles = await getUserRoles(user.id);

    const session = await getSession();
    session.user = {
      id: user.id,
      email: user.email,
      displayName: user.display_name ?? user.displayName ?? null,
      role: roles[0],
    };
    await session.save();

    return NextResponse.json({ user: session.user }, { status: 201 });
  } catch (err: any) {
    
    return NextResponse.json(
      { error: err?.message ?? "Invalid data" },
      { status: 400 }
    );
  }
}
