import { NextRequest, NextResponse } from "next/server";
import { requireAuth, requireRole } from "@/lib/rbac";
import { getDb } from "@/lib/db";
import { updateUserSchema } from "@/lib/validators";

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const gate = await requireAuth();
  if (!gate.ok) return NextResponse.json({ error: gate.error }, { status: gate.status });

  const db = await getDb();
  const rs = await db.request().input("id", Number(params.id)).query(`
    SELECT id, email, display_name AS displayName, is_active AS isActive, created_at AS createdAt
    FROM dbo.Users WHERE id = @id
  `);
  const user = rs.recordset[0];
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ user });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const sessionGate = await requireAuth();
  if (!sessionGate.ok) return NextResponse.json({ error: sessionGate.error }, { status: sessionGate.status });

  const isAdminGate = await requireRole("admin");
  const sessionUser = sessionGate.ok ? sessionGate.user : undefined;

  // Allow self to update own displayName; admins can update anything (incl. roles/isActive)
  const body = await req.json();
  const parsed = updateUserSchema.parse(body);

  const targetId = Number(params.id);
  const isSelf = sessionUser?.id === targetId.toString();
  if (!isSelf && !isAdminGate.ok) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const db = await getDb();
  if (parsed.displayName !== undefined) {
    await db.request().input("id", targetId).input("dn", parsed.displayName).query(`
      UPDATE dbo.Users SET display_name = @dn, updated_at = SYSUTCDATETIME() WHERE id = @id
    `);
  }

  if (isAdminGate.ok) {
    if (parsed.isActive !== undefined) {
      await db.request().input("id", targetId).input("ia", parsed.isActive).query(`
        UPDATE dbo.Users SET is_active = @ia, updated_at = SYSUTCDATETIME() WHERE id = @id
      `);
    }
    if (parsed.roles) {
      // Reset roles
      await db.request().input("id", targetId).query(`DELETE FROM dbo.UserRoles WHERE user_id = @id`);
      if (parsed.roles.length) {
        for (const roleName of parsed.roles) {
          await db.request().input("uid", targetId).input("rname", roleName).query(`
            INSERT INTO dbo.UserRoles(user_id, role_id)
            SELECT @uid, r.id FROM dbo.Roles r WHERE r.name = @rname
          `);
        }
      }
    }
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const gate = await requireRole("admin");
  if (!gate.ok) return NextResponse.json({ error: gate.error }, { status: gate.status });

  const db = await getDb();
  await db.request().input("id", Number(params.id)).query(`DELETE FROM dbo.Users WHERE id = @id`);
  return NextResponse.json({ ok: true });
}
