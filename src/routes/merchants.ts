import { Router } from 'express';
import { query } from '../db/client.js';

const router = Router();

router.get('/:id/payments', async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = '20' } = req.query;
    const rows = await query(
      'SELECT * FROM payments WHERE merchant_id = ? ORDER BY created_at DESC LIMIT ?',
      [id, Number(limit) || 20]
    );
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

export default router;
