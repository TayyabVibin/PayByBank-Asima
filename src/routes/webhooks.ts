import { Router } from 'express';

const router = Router();

// POST /webhooks/asima - Webhook handler (implementation pending)
router.post('/asima', (req, res) => {
  res.status(501).json({ error: 'Not implemented' });
});

export default router;
