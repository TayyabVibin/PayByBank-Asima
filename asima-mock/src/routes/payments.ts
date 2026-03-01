import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { savePayment, getPayment } from '../store.js';

export const paymentsRouter = Router();

paymentsRouter.post('/', (req, res) => {
  const { amount, merchant_payment_reference, redirect_url, webhook_url, creditor, debtor, selected_aspsp } = req.body;

  if (!amount || !merchant_payment_reference || !redirect_url || !creditor) {
    return res.status(422).json({
      message: 'The given data was invalid.',
      errors: {
        amount: amount ? undefined : ['The amount field is required.'],
        merchant_payment_reference: merchant_payment_reference ? undefined : ['The merchant payment reference field is required.'],
        redirect_url: redirect_url ? undefined : ['A redirect URL is required for payment completion.'],
        creditor: creditor ? undefined : ['The creditor field is required.'],
      },
    });
  }

  const asimaPaymentId = uuidv4().replace(/-/g, '').slice(0, 8);
  const redirectBase = process.env.APP_REDIRECT_BASE || 'http://localhost:4000';
  const redirectTo = `${redirectBase}/auth/simulate/${asimaPaymentId}`;

  const payment = {
    asima_payment_id: asimaPaymentId,
    merchant_payment_reference,
    amount,
    currency: 'GBP',
    status: 'Created',
    redirect_url,
    webhook_url: webhook_url || process.env.APP_WEBHOOK_URL,
    creditor: { name: creditor.name, account_number: creditor.account_number, sort_code: creditor.sort_code },
    debtor: debtor ? { name: debtor.name, account_number: debtor.account_number, sort_code: debtor.sort_code } : undefined,
    selected_aspsp: selected_aspsp || 'lloyds-bank',
    redirect_to: redirectTo,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  savePayment(payment);

  res.status(201).json({
    data: {
      id: asimaPaymentId,
      asima_payment_id: asimaPaymentId,
      merchant_payment_reference: payment.merchant_payment_reference,
      amount: payment.amount,
      currency: payment.currency,
      status: payment.status,
      redirect_url: payment.redirect_url,
      webhook_url: payment.webhook_url,
      creditor: payment.creditor,
      debtor: payment.debtor,
      selected_aspsp: payment.selected_aspsp,
      redirect_to: payment.redirect_to,
      created_at: payment.created_at,
      updated_at: payment.updated_at,
    },
  });
});

paymentsRouter.get('/:id', (req, res) => {
  const payment = getPayment(req.params.id);
  if (!payment) {
    return res.status(404).json({ message: 'Payment not found.' });
  }
  res.json({
    data: {
      id: payment.asima_payment_id,
      asima_payment_id: payment.asima_payment_id,
      merchant_payment_reference: payment.merchant_payment_reference,
      amount: payment.amount,
      currency: payment.currency,
      status: payment.status,
      redirect_url: payment.redirect_url,
      creditor: payment.creditor,
      debtor: payment.debtor,
      selected_aspsp: payment.selected_aspsp,
      redirect_to: payment.redirect_to,
      created_at: payment.created_at,
      updated_at: payment.updated_at,
    },
  });
});
