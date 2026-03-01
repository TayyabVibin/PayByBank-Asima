import { Router } from 'express';
import { getPayment, updatePaymentStatus } from './store.js';
import { sendWebhook } from './webhookSender.js';

export const authRouter = Router();

/**
 * Simulated bank auth page - /auth/simulate/:asimaPaymentId
 * Renders HTML with Success / Fail / Cancel buttons.
 * Implementation of webhook sender pending.
 */
authRouter.get('/simulate/:asimaPaymentId', (req, res) => {
  const { asimaPaymentId } = req.params;
  const payment = getPayment(asimaPaymentId);

  if (!payment) {
    return res.status(404).send('Payment not found');
  }

  const redirectBase = process.env.APP_REDIRECT_BASE || 'http://localhost:3000';
  const successUrl = `${payment.redirect_url}?asima_payment_id=${asimaPaymentId}`;

  res.send(`
    <!DOCTYPE html>
    <html>
    <head><title>Simulate Bank Auth</title></head>
    <body style="font-family:sans-serif;max-width:400px;margin:50px auto;padding:20px">
      <h2>Simulate Bank Authentication</h2>
      <p>Payment: £${(payment.amount / 100).toFixed(2)} to ${payment.creditor.name}</p>
      <p>Reference: ${payment.merchant_payment_reference}</p>
      <div style="display:flex;gap:10px;margin-top:20px">
        <a href="/auth/confirm/${asimaPaymentId}/settled?redirect=${encodeURIComponent(successUrl)}" 
           style="padding:12px 24px;background:#22c55e;color:white;text-decoration:none;border-radius:8px">Success</a>
        <a href="/auth/confirm/${asimaPaymentId}/failed?redirect=${encodeURIComponent(successUrl)}" 
           style="padding:12px 24px;background:#ef4444;color:white;text-decoration:none;border-radius:8px">Fail</a>
        <a href="/auth/confirm/${asimaPaymentId}/cancelled?redirect=${encodeURIComponent(successUrl)}" 
           style="padding:12px 24px;background:#6b7280;color:white;text-decoration:none;border-radius:8px">Cancel</a>
      </div>
    </body>
    </html>
  `);
});

/**
 * Confirm handler - sends webhook, updates status, redirects.
 */
authRouter.get('/confirm/:asimaPaymentId/:status', async (req, res) => {
  const { asimaPaymentId, status } = req.params;
  const redirect = req.query.redirect as string;

  const asimaStatus = status.charAt(0).toUpperCase() + status.slice(1);
  updatePaymentStatus(asimaPaymentId, asimaStatus);

  try {
    await sendWebhook(asimaPaymentId, asimaStatus);
  } catch (err) {
    console.error('Webhook send failed:', err);
  }

  if (redirect) {
    return res.redirect(redirect);
  }
  res.redirect('/');
});
