import initSqlJs from 'sql.js';
import path from 'path';
import fs from 'fs';

const defaultPath = path.join(process.cwd(), 'data', 'paybybank.sqlite');
const dbPath = process.env.DATABASE_URL || defaultPath;

let db: import('sql.js').Database | null = null;
let initPromise: Promise<import('sql.js').Database> | null = null;

async function getDb(): Promise<import('sql.js').Database> {
  if (db) return db;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const SQL = await initSqlJs();
    const dir = path.dirname(dbPath);

    if (fs.existsSync(dbPath)) {
      const buffer = fs.readFileSync(dbPath);
      db = new SQL.Database(buffer);
    } else {
      fs.mkdirSync(dir, { recursive: true });
      db = new SQL.Database();
    }

    db.run('PRAGMA journal_mode = WAL');
    db.run('PRAGMA foreign_keys = ON');
    return db;
  })();

  return initPromise;
}

function saveDb() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  }
}

export async function query<T = unknown>(sql: string, params: unknown[] = []): Promise<T[]> {
  const database = await getDb();
  const stmt = database.prepare(sql);
  if (params.length) stmt.bind(params as number[]);
  const rows: Record<string, unknown>[] = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject() as Record<string, unknown>);
  }
  stmt.free();
  saveDb();
  return rows as T[];
}

export async function run(sql: string, params: unknown[] = []): Promise<{ lastInsertRowid: number; changes: number }> {
  const database = await getDb();
  const stmt = database.prepare(sql);
  if (params.length) stmt.bind(params as number[]);
  stmt.step();
  stmt.free();
  const changes = database.getRowsModified();
  saveDb();
  return { lastInsertRowid: 0, changes };
}

export async function getClient(): Promise<import('sql.js').Database> {
  return getDb();
}

export async function exec(sql: string): Promise<void> {
  const database = await getDb();
  database.exec(sql);
  saveDb();
}
