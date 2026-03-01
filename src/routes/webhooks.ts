import { Router, Request, Response } from 'express';
import { verifySignature, processWebhook } from '../services/webhookService.js';
import { query, run } from '../db/client.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

router.post('/asima', async (req: Request & { rawBody?: Buffer }, res: Response) => {
  try {
    const rawBody = req.rawBody?.toString() || JSON.stringify(req.body);
    const signature = req.headers['x-asima-signature'] as string;

    if (!verifySignature(rawBody, signature || '')) {
      return res.status(401).json({ error: 'Invalid signature' });
    }

    const payload = typeof req.body === 'object' ? req.body : JSON.parse(rawBody);

    // Log webhook for troubleshooting
    const paymentRows = await query<{ id: string }>(
      'SELECT id FROM payments WHERE asima_payment_id = ?',
      [payload.payment_id || payload.asima_payment_id]
    );
    const paymentId = paymentRows[0]?.id;
    if (paymentId) {
      await run(
        `INSERT INTO webhook_logs (id, payment_id, raw_payload, received_at) VALUES (?, ?, ?, NOW())`,
        [uuidv4(), paymentId, rawBody]
      );
    }

    const result = await processWebhook(payload);

    // Return 200 even for duplicate (idempotency)
    res.status(200).json({ received: true, processed: result.processed });
  } catch (err) {
    console.error('Webhook error:', err);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

export default router;
