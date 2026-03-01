import pg from 'pg';

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30000,
});

function toPgParams(sql: string, params: unknown[]): { sql: string; params: unknown[] } {
  let i = 0;
  const newSql = sql.replace(/\?/g, () => `$${++i}`);
  return { sql: newSql, params };
}

export async function query<T = unknown>(sql: string, params: unknown[] = []): Promise<T[]> {
  const { sql: pgSql, params: pgParams } = toPgParams(sql, params);
  const result = await pool.query(pgSql, pgParams);
  return (result.rows || []) as T[];
}

export async function run(sql: string, params: unknown[] = []): Promise<{ lastInsertRowid: number; changes: number }> {
  const { sql: pgSql, params: pgParams } = toPgParams(sql, params);
  const result = await pool.query(pgSql, pgParams);
  return {
    lastInsertRowid: 0,
    changes: result.rowCount ?? 0,
  };
}

export async function exec(sql: string): Promise<void> {
  await pool.query(sql);
}

export async function getClient(): Promise<pg.PoolClient> {
  return pool.connect();
}

export default pool;
