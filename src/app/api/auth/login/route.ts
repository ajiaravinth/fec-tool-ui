import { NextRequest, NextResponse } from "next/server";
import { loginSchema } from "@/lib/validators";
import { findUserByEmail, getUserRoles, verifyPassword } from "@/lib/auth";
import { getSession } from "@/lib/session";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = loginSchema.parse(body);

    const user = await findUserByEmail(email);
    if (!user || !user.isActive) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const roles = await getUserRoles(user.id);
    const session = await getSession();
    session.user = {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: roles[0],
    };
    await session.save();

    return NextResponse.json({ user: session.user });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "Invalid data" }, { status: 400 });
  }
}
