import 'dotenv/config';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { ZodError } from 'zod';
import { pool } from './db/pool.js';
import { authRouter } from './routes/auth.js';
import { curriculumRouter } from './routes/curriculum.js';
import { practiceRouter } from './routes/practice.js';
import { dashboardRouter } from './routes/dashboard.js';
import { newsRouter } from './routes/news.js';

export const app = express();
const port = Number(process.env.PORT ?? 4000);
const corsOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim())
  : true;

app.use(cors({ origin: corsOrigins, credentials: true }));
app.use(express.json());

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch {
    res.status(503).json({ status: 'degraded', database: 'disconnected' });
  }
});

app.use('/api/auth', authRouter);
app.use('/api/news', newsRouter);
app.use('/api', curriculumRouter);
app.use('/api', practiceRouter);
app.use('/api/dashboard', dashboardRouter);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  void _next;
  if (err instanceof ZodError) {
    res.status(400).json({ error: 'Invalid request payload', details: err.flatten() });
    return;
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

if (!process.env.VERCEL) {
  app.listen(port, () => {
    console.log(`QuantCraft API listening on http://localhost:${port}`);
  });
}

export default app;