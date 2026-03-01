import { Router } from 'express';

const router = Router();

// POST /api/payments - Create payment (implementation pending)
router.post('/', (_req, res) => {
  res.status(501).json({ error: 'Not implemented' });
});

// GET /api/payments/:id - Payment status (implementation pending)
router.get('/:id', (req, res) => {
  res.status(501).json({ error: 'Not implemented', id: req.params.id });
});

export default router;
