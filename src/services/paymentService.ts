import { v4 as uuidv4 } from 'uuid';
import { createAsimaPayment, getAsimaPaymentStatus } from './asimaClient.js';
import { query, run } from '../db/client.js';
import { normalizeAsimaStatus } from './stateMachine.js';

export interface CreatePaymentInput {
  merchant_id: string;
  amount: number;
  merchant_reference: string;
  redirect_url: string;
  creditor: { name: string; account_number: string; sort_code: string };
  description?: string;
}

export interface Payment {
  id: string;
  merchant_id: string;
  asima_payment_id: string;
  merchant_reference: string;
  amount: number;
  currency: string;
  status: string;
  redirect_url: string;
  creditor_name: string;
  account_number: string;
  sort_code: string;
  redirect_to?: string;
  google_review_url?: string;
  whatsapp_enabled?: boolean;
  email_receipt_enabled?: boolean;
  created_at: string;
  updated_at: string;
}

const APP_PUBLIC_URL = process.env.APP_PUBLIC_URL || 'http://localhost:3000';

export async function createPayment(input: CreatePaymentInput): Promise<Payment & { redirect_to: string }> {
  const { merchant_id, amount, merchant_reference, redirect_url, creditor, description } = input;
  const paymentId = uuidv4();
  const webhookUrl = process.env.APP_WEBHOOK_URL || 'http://localhost:3000/webhooks/asima';
  const finalRedirectUrl = redirect_url || `${APP_PUBLIC_URL}/pay/${paymentId}?return=1`;

  const asimaPayload = {
    amount,
    merchant_payment_reference: merchant_reference,
    redirect_url: finalRedirectUrl,
    webhook_url: webhookUrl,
    creditor,
  };

  const asimaRes = await createAsimaPayment(asimaPayload) as Record<string, unknown>;
  const asimaData = (asimaRes.data || asimaRes) as Record<string, unknown>;
  const asimaPaymentId = String(asimaData.asima_payment_id || asimaData.id || '');
  const redirectTo = String(asimaData.redirect_to || '');

  await run(
    `INSERT INTO payments (id, merchant_id, asima_payment_id, merchant_reference, amount, currency, status, redirect_url, creditor_name, account_number, sort_code, description)
     VALUES (?, ?, ?, ?, ?, 'GBP', 'created', ?, ?, ?, ?, ?)`,
    [paymentId, merchant_id, asimaPaymentId, merchant_reference, amount, finalRedirectUrl, creditor.name, creditor.account_number, creditor.sort_code, description || null]
  );

  await run(
    `INSERT INTO payment_status_history (id, payment_id, from_status, to_status, source)
     VALUES (?, ?, NULL, 'created', 'create')`,
    [uuidv4(), paymentId]
  );

  const rows = await query<Payment & { google_review_url?: string; whatsapp_enabled?: boolean; email_receipt_enabled?: boolean }>(
    'SELECT p.*, m.google_review_url, m.whatsapp_enabled, m.email_receipt_enabled FROM payments p LEFT JOIN merchants m ON p.merchant_id = m.id WHERE p.id = ?',
    [paymentId]
  );
  const payment = rows[0];
  if (!payment) throw new Error('Failed to create payment');

  return { ...payment, redirect_to: redirectTo };
}

export async function getPayment(id: string, poll = false): Promise<Payment | null> {
  const rows = await query<Payment & { google_review_url?: string; whatsapp_enabled?: boolean; email_receipt_enabled?: boolean }>(
    'SELECT p.*, m.google_review_url, m.whatsapp_enabled, m.email_receipt_enabled FROM payments p LEFT JOIN merchants m ON p.merchant_id = m.id WHERE p.id = ?',
    [id]
  );
  let payment = rows[0];
  if (!payment) return null;

  if (poll) {
    try {
      const asimaRes = await getAsimaPaymentStatus(payment.asima_payment_id) as Record<string, unknown>;
      const asimaData: Record<string, unknown> = (asimaRes.data || asimaRes) as Record<string, unknown>;
      const asimaStatus = String(asimaData['status'] || '');
      const ourStatus = normalizeAsimaStatus(asimaStatus);

      if (ourStatus !== payment.status) {
        const { isValidTransition } = await import('./stateMachine.js');
        if (isValidTransition(payment.status as Parameters<typeof isValidTransition>[0], ourStatus)) {
          await run("UPDATE payments SET status = ?, updated_at = NOW() WHERE id = ?", [ourStatus, id]);
          await run(
            `INSERT INTO payment_status_history (id, payment_id, from_status, to_status, source)
             VALUES (?, ?, ?, ?, 'polling')`,
            [uuidv4(), id, payment.status, ourStatus]
          );
          const updated = await query<Payment & { google_review_url?: string; whatsapp_enabled?: boolean; email_receipt_enabled?: boolean }>(
            'SELECT p.*, m.google_review_url, m.whatsapp_enabled, m.email_receipt_enabled FROM payments p LEFT JOIN merchants m ON p.merchant_id = m.id WHERE p.id = ?',
            [id]
          );
          payment = updated[0]!;
        }
      }
    } catch {
      // Ignore polling errors
    }
  }

  const asimaPublicUrl = process.env.ASIMA_PUBLIC_URL || process.env.ASIMA_API_URL || 'http://localhost:4000';
  const redirectTo = `${asimaPublicUrl}/auth/simulate/${payment.asima_payment_id}`;
  return { ...payment, redirect_to: redirectTo };
}

export async function getPaymentByAsimaId(asimaPaymentId: string): Promise<Payment | null> {
  const rows = await query<Payment>('SELECT * FROM payments WHERE asima_payment_id = ?', [asimaPaymentId]);
  return rows[0] ?? null;
}
