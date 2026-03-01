import { Router } from 'express';
import { run } from '../db/client.js';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const { merchant_id, payment_id, subject, message } = req.body;
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({ error: 'Message is required' });
    }
    await run(
      `INSERT INTO support_requests (merchant_id, payment_id, subject, message)
       VALUES (?, ?, ?, ?)`,
      [merchant_id || null, payment_id || null, subject || null, message.trim()]
    );
    res.status(201).json({ ok: true, message: "Support request submitted. We'll get back to you." });
  } catch (err) {
    console.error('Support request error:', err);
    res.status(500).json({ error: 'Failed to submit support request' });
  }
});

export default router;
