import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/rbac";
import { getDb } from "@/lib/db";
import { registerSchema } from "@/lib/validators";

// Ensure the schema includes the 'role' property
import { createUser } from "@/lib/auth";

export async function GET() {
  const gate = await requireRole("admin");
  if (!gate.ok)
    return NextResponse.json({ error: gate.error }, { status: gate.status });

  const db = await getDb();
  const rs = await db.request().query(`
    SELECT 
        u.id, 
        u.email, 
        u.display_name AS displayName, 
        u.is_active AS isActive, 
        u.created_at AS createdAt,
        r.name AS role
    FROM dbo.Users AS u
    INNER JOIN dbo.UserRoles AS ur ON u.id = ur.user_id
    INNER JOIN dbo.Roles AS r ON ur.role_id = r.id
    ORDER BY u.created_at ASC;
  `);
  return NextResponse.json({ users: rs.recordset });
}

export async function POST(req: NextRequest) {
  const gate = await requireRole("admin");
  if (!gate.ok)
    return NextResponse.json({ error: gate.error }, { status: gate.status });

  const body = await req.json();
  const parsed = registerSchema.parse(body);

  const user = await createUser(parsed.email, parsed.password ?? "admin@123", parsed.displayName, parsed.role)
  return NextResponse.json({ user }, { status: 201 });
}
