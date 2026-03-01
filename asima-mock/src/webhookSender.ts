import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { getPayment } from './store.js';

export interface WebhookPayload {
  webhook_event_id: string;
  payment_id: string;
  asima_payment_id: string;
  merchant_payment_reference: string;
  status: string;
  amount: number;
  currency: string;
  created_at: string;
  updated_at: string;
}

export async function sendWebhook(asimaPaymentId: string, status: string): Promise<void> {
  const payment = getPayment(asimaPaymentId);
  if (!payment) {
    throw new Error(`Payment not found: ${asimaPaymentId}`);
  }

  const webhookUrl = payment.webhook_url || process.env.APP_WEBHOOK_URL;
  if (!webhookUrl) {
    console.warn('No webhook URL configured, skipping webhook send');
    return;
  }

  const secret = process.env.WEBHOOK_SECRET || 'poc-webhook-secret';
  const webhookEventId = uuidv4();

  const payload: WebhookPayload = {
    webhook_event_id: webhookEventId,
    payment_id: asimaPaymentId,
    asima_payment_id: asimaPaymentId,
    merchant_payment_reference: payment.merchant_payment_reference,
    status,
    amount: payment.amount,
    currency: payment.currency,
    created_at: payment.created_at,
    updated_at: payment.updated_at,
  };

  const body = JSON.stringify(payload);
  const signature = crypto.createHmac('sha256', secret).update(body).digest('hex');

  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Asima-Signature': `sha256=${signature}`,
    },
    body,
  });

  if (!response.ok) {
    throw new Error(`Webhook failed: ${response.status} ${response.statusText}`);
  }
}
