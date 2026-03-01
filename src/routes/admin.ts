import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { query, run } from '../db/client.js';

const router = Router();

router.post('/merchants', async (req, res) => {
  try {
    const { business_name, account_number, sort_code, google_review_url } = req.body;
    if (!business_name || !account_number || !sort_code) {
      return res.status(400).json({ error: 'Missing required fields: business_name, account_number, sort_code' });
    }
    const id = uuidv4();
    await run(
      `INSERT INTO merchants (id, business_name, account_number, sort_code, status, google_review_url)
       VALUES (?, ?, ?, ?, 'pending', ?)`,
      [id, business_name, account_number, sort_code, google_review_url || null]
    );
    const rows = await query('SELECT * FROM merchants WHERE id = ?', [id]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('Create merchant error:', err);
    res.status(500).json({ error: 'Failed to create merchant' });
  }
});

router.get('/merchants', async (_req, res) => {
  try {
    const rows = await query('SELECT * FROM merchants ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    console.error('List merchants error:', err);
    res.status(500).json({ error: 'Failed to list merchants' });
  }
});

router.patch('/merchants/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, business_name, account_number, sort_code, google_review_url } = req.body;

    const updates: string[] = [];
    const params: unknown[] = [];

    if (status && ['pending', 'approved', 'rejected'].includes(status)) {
      updates.push('status = ?');
      params.push(status);
    }
    if (business_name !== undefined) {
      updates.push('business_name = ?');
      params.push(business_name);
    }
    if (account_number !== undefined) {
      updates.push('account_number = ?');
      params.push(account_number);
    }
    if (sort_code !== undefined) {
      updates.push('sort_code = ?');
      params.push(sort_code);
    }
    if (google_review_url !== undefined) {
      updates.push('google_review_url = ?');
      params.push(google_review_url);
    }
    if (req.body.active !== undefined) {
      updates.push('active = ?');
      params.push(Boolean(req.body.active));
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No valid updates' });
    }

    updates.push("updated_at = NOW()");
    params.push(id);

    await run(`UPDATE merchants SET ${updates.join(', ')} WHERE id = ?`, params);
    const rows = await query('SELECT * FROM merchants WHERE id = ?', [id]);
    if (!rows.length) return res.status(404).json({ error: 'Merchant not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error('Update merchant error:', err);
    res.status(500).json({ error: 'Failed to update merchant' });
  }
});

router.get('/transactions', async (req, res) => {
  try {
    const { merchant_id, status, limit = '100', search, from, to } = req.query;
    let sql = `
      SELECT p.*, m.business_name as merchant_name
      FROM payments p
      LEFT JOIN merchants m ON p.merchant_id = m.id
      WHERE 1=1
    `;
    const params: unknown[] = [];

    if (merchant_id) {
      sql += ' AND p.merchant_id = ?';
      params.push(merchant_id);
    }
    if (status) {
      sql += ' AND p.status = ?';
      params.push(status);
    }
    if (search && typeof search === 'string') {
      sql += ' AND p.merchant_reference ILIKE ?';
      params.push(`%${search}%`);
    }
    if (from && typeof from === 'string') {
      sql += ' AND p.created_at >= ?';
      params.push(from);
    }
    if (to && typeof to === 'string') {
      sql += ' AND p.created_at <= ?';
      params.push(to);
    }
    sql += ' ORDER BY p.created_at DESC LIMIT ?';
    params.push(Number(limit) || 100);

    const rows = await query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error('List transactions error:', err);
    res.status(500).json({ error: 'Failed to list transactions' });
  }
});

router.get('/transactions/export', async (req, res) => {
  try {
    const { merchant_id, status, search, from, to } = req.query;
    let sql = `
      SELECT p.*, m.business_name as merchant_name
      FROM payments p
      LEFT JOIN merchants m ON p.merchant_id = m.id
      WHERE 1=1
    `;
    const params: unknown[] = [];

    if (merchant_id) {
      sql += ' AND p.merchant_id = ?';
      params.push(merchant_id);
    }
    if (status) {
      sql += ' AND p.status = ?';
      params.push(status);
    }
    if (search && typeof search === 'string') {
      sql += ' AND p.merchant_reference ILIKE ?';
      params.push(`%${search}%`);
    }
    if (from && typeof from === 'string') {
      sql += ' AND p.created_at >= ?';
      params.push(from);
    }
    if (to && typeof to === 'string') {
      sql += ' AND p.created_at <= ?';
      params.push(to);
    }
    sql += ' ORDER BY p.created_at DESC';

    const rows = (await query(sql, params)) as Record<string, unknown>[];
    const headers = ['id', 'asima_payment_id', 'merchant_id', 'merchant_name', 'merchant_reference', 'amount', 'currency', 'status', 'creditor_name', 'account_number', 'sort_code', 'created_at', 'updated_at'];
    const csv = [headers.join(',')];
    for (const row of rows) {
      csv.push(headers.map((h) => JSON.stringify(String(row[h] ?? ''))).join(','));
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="admin-transactions.csv"');
    res.send(csv.join('\n'));
  } catch (err) {
    console.error('Export transactions error:', err);
    res.status(500).json({ error: 'Failed to export transactions' });
  }
});

router.get('/payments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const paymentRows = await query('SELECT p.*, m.business_name as merchant_name FROM payments p LEFT JOIN merchants m ON p.merchant_id = m.id WHERE p.id = ?', [id]);
    if (!paymentRows.length) return res.status(404).json({ error: 'Payment not found' });
    const historyRows = await query('SELECT from_status, to_status, source, created_at FROM payment_status_history WHERE payment_id = ? ORDER BY created_at ASC', [id]);
    const payment = paymentRows[0] as Record<string, unknown>;
    res.json({ ...payment, status_history: historyRows });
  } catch (err) {
    console.error('Get payment detail error:', err);
    res.status(500).json({ error: 'Failed to get payment' });
  }
});

router.patch('/payments/:id/mark-received', async (req, res) => {
  try {
    const { id } = req.params;
    const rows = await query<{ id: string; status: string }>('SELECT id, status FROM payments WHERE id = ?', [id]);
    if (!rows.length) return res.status(404).json({ error: 'Payment not found' });
    const fromStatus = rows[0].status;

    await run("UPDATE payments SET status = 'settled', updated_at = NOW() WHERE id = ?", [id]);
    await run(
      `INSERT INTO payment_status_history (id, payment_id, from_status, to_status, source)
       VALUES (?, ?, ?, 'settled', 'webhook')`,
      [uuidv4(), id, fromStatus]
    );
    const updated = await query('SELECT * FROM payments WHERE id = ?', [id]);
    res.json(updated[0]);
  } catch (err) {
    console.error('Mark received error:', err);
    res.status(500).json({ error: 'Failed to mark received' });
  }
});

export default router;
