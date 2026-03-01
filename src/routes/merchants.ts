import { Router } from 'express';
import { query, run } from '../db/client.js';

const router = Router();

router.get('/:id/payments', async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = '20', status } = req.query;
    let sql = 'SELECT * FROM payments WHERE merchant_id = ?';
    const params: unknown[] = [id];
    if (status && typeof status === 'string') {
      sql += ' AND status = ?';
      params.push(status);
    }
    sql += ' ORDER BY created_at DESC LIMIT ?';
    params.push(Number(limit) || 20);
    const rows = await query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error('List merchant payments error:', err);
    res.status(500).json({ error: 'Failed to list payments' });
  }
});

router.get('/:id/payments/export', async (req, res) => {
  try {
    const { id } = req.params;
    const rows = await query(
      'SELECT id, asima_payment_id, merchant_reference, amount, currency, status, created_at FROM payments WHERE merchant_id = ? ORDER BY created_at DESC',
      [id]
    );

    const headers = ['id', 'asima_payment_id', 'merchant_reference', 'amount', 'currency', 'status', 'created_at'];
    const csv = [headers.join(',')];
    for (const row of rows as Record<string, unknown>[]) {
      csv.push(headers.map((h) => JSON.stringify(String(row[h] ?? ''))).join(','));
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="payments-${id}.csv"`);
    res.send(csv.join('\n'));
  } catch (err) {
    console.error('Export error:', err);
    res.status(500).json({ error: 'Failed to export' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const rows = await query('SELECT * FROM merchants WHERE id = ?', [id]);
    if (!rows.length) return res.status(404).json({ error: 'Merchant not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error('Get merchant error:', err);
    res.status(500).json({ error: 'Failed to get merchant' });
  }
});

router.patch('/:id/settings', async (req, res) => {
  try {
    const { id } = req.params;
    const { google_review_url, whatsapp_enabled, email_receipt_enabled } = req.body;

    const updates: string[] = [];
    const params: unknown[] = [];

    if (google_review_url !== undefined) {
      updates.push('google_review_url = ?');
      params.push(google_review_url);
    }
    if (whatsapp_enabled !== undefined) {
      updates.push('whatsapp_enabled = ?');
      params.push(Boolean(whatsapp_enabled));
    }
    if (email_receipt_enabled !== undefined) {
      updates.push('email_receipt_enabled = ?');
      params.push(Boolean(email_receipt_enabled));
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
    console.error('Update merchant settings error:', err);
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

export default router;
