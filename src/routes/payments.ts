import { Router } from 'express';
import { createPayment, getPayment } from '../services/paymentService.js';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const { merchant_id, amount, merchant_reference, redirect_url, creditor, description } = req.body;
    if (!merchant_id || !amount || !merchant_reference || !creditor) {
      return res.status(400).json({
        error: 'Missing required fields: merchant_id, amount, merchant_reference, creditor',
      });
    }
    const payment = await createPayment({
      merchant_id,
      amount: Number(amount),
      merchant_reference,
      redirect_url,
      creditor,
      description,
    });
    res.status(201).json(payment);
  } catch (err) {
    console.error('Create payment error:', err);
    res.status(500).json({ error: 'Failed to create payment' });
  }
});

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!id || !UUID_REGEX.test(id)) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    const poll = req.query.poll === 'true';
    const payment = await getPayment(id, poll);
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    res.json(payment);
  } catch (err) {
    console.error('Get payment error:', err);
    res.status(500).json({ error: 'Failed to get payment' });
  }
});

export default router;
