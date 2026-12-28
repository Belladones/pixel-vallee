import { sqlRepository } from "./sql.js";
export async function postgres(c) {
  const { Pool } = await import("pg");
  const pool = new Pool({
    connectionString: c.DATABASE_URL,
    max: c.DB_POOL,
    connectionTimeoutMillis: 5000,
    statement_timeout: 10000,
  });
  pool.on("error", () => console.error("Connexion PostgreSQL interrompue"));
  const run = async (sql, params = []) =>
    (await pool.query(sql, params)).rows[0];
  const close = () => pool.end();
  return sqlRepository(run, close);
}
