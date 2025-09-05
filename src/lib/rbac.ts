import { getSession } from "./session";

export async function requireAuth() {
  const session = await getSession();
  if (!session.user) {
    return { ok: false as const, status: 401, error: "Unauthorized" };
  }
  return { ok: true as const, user: session.user };
}

export async function requireRole(required: string | string[]) {
  const session = await getSession();
  const roles = session.user?.role ?? "";
  const needed = Array.isArray(required) ? required : [required];
  const ok = needed.some(r => roles.includes(r));
  if (!ok) {
    return { ok: false as const, status: 403, error: "Forbidden" };
  }
  return { ok: true as const, user: session.user! };
}
