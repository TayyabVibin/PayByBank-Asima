import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { query, run } from '../db/client.js';
import { isValidTransition, normalizeAsimaStatus } from './stateMachine.js';

const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || 'poc-webhook-secret';

export function verifySignature(body: string, signature: string): boolean {
  if (!signature || !signature.startsWith('sha256=')) return false;
  const expected = crypto.createHmac('sha256', WEBHOOK_SECRET).update(body).digest('hex');
  const received = signature.slice(7);
  if (expected.length !== received.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(received, 'hex'));
  } catch {
    return false;
  }
}

export interface WebhookPayload {
  webhook_event_id: string;
  payment_id: string;
  asima_payment_id?: string;
  status: string;
}

export async function processWebhook(payload: WebhookPayload): Promise<{ processed: boolean }> {
  const webhookEventId = payload.webhook_event_id;
  const asimaPaymentId = payload.payment_id || payload.asima_payment_id;

  if (!webhookEventId || !asimaPaymentId) {
    throw new Error('Missing webhook_event_id or payment_id');
  }

  const existing = await query<{ id: string }>('SELECT id FROM webhook_events WHERE webhook_event_id = ?', [webhookEventId]);
  if (existing.length > 0) {
    return { processed: false };
  }

  const payments = await query<{ id: string; status: string }>(
    'SELECT id, status FROM payments WHERE asima_payment_id = ?',
    [asimaPaymentId]
  );
  const payment = payments[0];
  if (!payment) {
    throw new Error(`Payment not found: ${asimaPaymentId}`);
  }

  const toStatus = normalizeAsimaStatus(payload.status);
  if (!isValidTransition(payment.status as Parameters<typeof isValidTransition>[0], toStatus)) {
    return { processed: false };
  }

  await run("UPDATE payments SET status = ?, updated_at = NOW() WHERE id = ?", [toStatus, payment.id]);
  await run(
    `INSERT INTO payment_status_history (id, payment_id, from_status, to_status, source)
     VALUES (?, ?, ?, ?, 'webhook')`,
    [uuidv4(), payment.id, payment.status, toStatus]
  );
  await run(
    `INSERT INTO webhook_events (id, webhook_event_id, payment_id, processed_at)
     VALUES (?, ?, ?, NOW())`,
    [uuidv4(), webhookEventId, payment.id]
  );

  return { processed: true };
}
