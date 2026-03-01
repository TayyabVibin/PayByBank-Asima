import express from 'express';
import cors from 'cors';
import { banksRouter } from './routes/banks.js';
import { paymentsRouter } from './routes/payments.js';
import { authRouter } from './auth-simulator.js';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'asima-mock' });
});

app.use('/v1/banks', banksRouter);
app.use('/v1/payments', paymentsRouter);
app.use('/auth', authRouter);

app.listen(PORT, () => {
  console.log(`Asima Mock server running on http://localhost:${PORT}`);
});
