import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { exec } from './client.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function migrate() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf-8');

  await exec(schema);

  // Add merchant columns (idempotent)
  await exec(`
    ALTER TABLE merchants ADD COLUMN IF NOT EXISTS whatsapp_enabled BOOLEAN DEFAULT true;
    ALTER TABLE merchants ADD COLUMN IF NOT EXISTS email_receipt_enabled BOOLEAN DEFAULT true;
    ALTER TABLE merchants ADD COLUMN IF NOT EXISTS active BOOLEAN DEFAULT true;
  `);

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

  // Add description to payments
  await exec(`ALTER TABLE payments ADD COLUMN IF NOT EXISTS description TEXT`);

  // Create support_requests table
  await exec(`
    CREATE TABLE IF NOT EXISTS support_requests (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      merchant_id UUID REFERENCES merchants(id),
      payment_id UUID REFERENCES payments(id),
      subject VARCHAR(255),
      message TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  console.log('Database initialized.');
  process.exit(0);
}

migrate().catch((err) => {
  console.error('Database init failed:', err);
  process.exit(1);
});
