import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { exec } from './client.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function migrate() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf-8');

  await exec(schema);

  // Seed default merchant for POC
  const { query } = await import('./client.js');
  const existing = await query<{ count: string }>('SELECT COUNT(*)::text as count FROM merchants');
  if (Number(existing[0]?.count ?? 0) === 0) {
    await exec(`
      INSERT INTO merchants (id, business_name, account_number, sort_code, status, google_review_url)
      VALUES ('a0000000-0000-0000-0000-000000000001', 'Demo Merchant', '12345678', '123456', 'approved', 'https://google.com');
    `);
    console.log('Seeded default merchant.');
  }

  console.log('Database migration completed.');
  process.exit(0);
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
