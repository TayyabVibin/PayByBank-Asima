import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import paymentsRouter from './routes/payments.js';
import webhooksRouter from './routes/webhooks.js';
import adminRouter from './routes/admin.js';
import merchantsRouter from './routes/merchants.js';
import supportRouter from './routes/support.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());

// Capture raw body for webhook signature verification
app.use(express.json({
  verify: (req: express.Request & { rawBody?: Buffer }, _res, buf) => {
    if (req.path?.startsWith('/webhooks')) {
      req.rawBody = buf;
    }
  },
}));

// API routes
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'paybybank-poc' });
});

// Proxy to Asima Mock for banks list
app.get('/api/banks', async (_req, res) => {
  try {
    const url = `${process.env.ASIMA_API_URL || 'http://localhost:4000'}/v1/banks?type=pis`;
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${process.env.ASIMA_API_TOKEN || 'mock-token'}` },
    });
    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error('Banks proxy error:', err);
    res.status(502).json({ error: 'Failed to fetch banks' });
  }
});

app.use('/api/payments', paymentsRouter);
app.use('/api/admin', adminRouter);
app.use('/api/merchants', merchantsRouter);
app.use('/api/support', supportRouter);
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
