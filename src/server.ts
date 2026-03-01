import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import paymentsRouter from './routes/payments.js';
import webhooksRouter from './routes/webhooks.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// API routes
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'paybybank-poc' });
});
app.use('/api/payments', paymentsRouter);
app.use('/webhooks', webhooksRouter);

// Serve frontend static files in production (when built)
const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
app.use(express.static(frontendDist));

// SPA fallback - serve index.html for client-side routes
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(frontendDist, 'index.html'), (err) => {
    if (err) res.status(404).send('Frontend not built. Run: cd frontend && npm run build');
  });
});

app.listen(PORT, () => {
  console.log(`PayByBank POC server running on http://localhost:${PORT}`);
});
