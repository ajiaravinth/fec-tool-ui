import bcrypt from "bcryptjs";
import { getDb } from "./db";

export async function findUserByEmail(email: string) {
  const db = await getDb();
  const result = await db.request().input("email", email).query(`
      SELECT u.id, u.email, u.password_hash AS passwordHash, u.display_name AS displayName, u.is_active AS isActive
      FROM dbo.Users u WHERE u.email = @email
    `);
  return result.recordset[0] ?? null;
}

export async function getUserRoles(
  userId: number
): Promise<("admin" | "manager" | "user")[]> {
  const db = await getDb();
  const result = await db.request().input("userId", userId).query(`
      SELECT r.name FROM dbo.UserRoles ur
      JOIN dbo.Roles r ON r.id = ur.role_id
      WHERE ur.user_id = @userId
    `);
  return result.recordset.map((r: any) => r.name);
}

export async function createUser(
  email: string,
  password: string,
  displayName?: string,
  role?: string
) {
  const hash = await bcrypt.hash(password, 12);
  const db = await getDb();
  const result = await db
    .request()
    .input("email", email)
    .input("passwordHash", hash)
    .input("displayName", displayName ?? null).query(`
      INSERT INTO dbo.Users(email, password_hash, display_name)
      OUTPUT INSERTED.id, INSERTED.email, INSERTED.display_name
      VALUES (@email, @passwordHash, @displayName)
    `);
  const user = result.recordset[0];
  // Give default "user" role
  await db
    .request()
    .input("userId", user.id)
    .input("roleName", role ?? "user").query(`
        INSERT INTO dbo.UserRoles (user_id, role_id)
        SELECT @userId, id FROM dbo.Roles WHERE name = @roleName;
    `);
  return user;
}

export async function verifyPassword(plain: string, hash: string) {
  return bcrypt.compare(plain, hash);
}
