import sql from "mssql";

const config: sql.config = {
  server: process.env.SQL_SERVER!,
  database: process.env.SQL_DATABASE!,
  user: process.env.SQL_USER!,
  password: process.env.SQL_PASSWORD!,
  options: {
    encrypt: process.env.SQL_ENCRYPT === "true",
    trustServerCertificate: process.env.SQL_TRUST_SERVER_CERTIFICATE === "true",
  },
  pool: {
    max: Number(process.env.SQL_POOL_MAX ?? 10),
    min: 0,
    idleTimeoutMillis: 30000,
  },
};

let pool: sql.ConnectionPool | null = null;

export async function getDb() {
  if (pool && pool.connected) return pool;
  if (!pool) pool = new sql.ConnectionPool(config);
  if (!pool.connected) await pool.connect();
  return pool;
}
