import { Router } from 'express';
import { z } from 'zod';
import { getDefaultUserId, pool } from '../db/pool.js';
import {
  generateCalcBatch,
  generateDailyGrid,
  generateShortcutQuestion,
  type CalcMode,
  type GridMode,
} from '../generators/index.js';

export const practiceRouter = Router();

const gridQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  mode: z.enum(['add', 'sub', 'mixed']).default('add'),
});

practiceRouter.get('/daily-grid', (req, res) => {
  const parsed = gridQuerySchema.parse(req.query);
  const date = parsed.date ?? new Date().toISOString().slice(0, 10);
  res.json(generateDailyGrid(date, parsed.mode as GridMode));
});

const gridSubmitSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  mode: z.enum(['add', 'sub', 'mixed']),
  seed: z.string(),
  matrix: z.array(z.array(z.number())),
  rowTargets: z.array(z.number()),
  colTargets: z.array(z.number()),
  correctCells: z.number().int().min(0).max(8),
  durationMs: z.number().int().min(0),
});

practiceRouter.post('/daily-grid/submit', async (req, res, next) => {
  try {
    const body = gridSubmitSchema.parse(req.body);
    const userId = await getDefaultUserId();
    const completed = body.correctCells === 8;

    const inserted = await pool.query(
      `INSERT INTO daily_grid_sessions
         (user_id, grid_date, mode, seed, matrix, row_targets, col_targets, correct_cells, duration_ms, completed)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7::jsonb, $8, $9, $10)
       RETURNING id, completed, created_at AS "createdAt"`,
      [
        userId,
        body.date,
        body.mode,
        body.seed,
        JSON.stringify(body.matrix),
        JSON.stringify(body.rowTargets),
        JSON.stringify(body.colTargets),
        body.correctCells,
        body.durationMs,
        completed,
      ]
    );

    if (completed) {
      await pool.query(
        `UPDATE users
         SET streak_days = CASE
           WHEN last_active_date = CURRENT_DATE THEN streak_days
           WHEN last_active_date = CURRENT_DATE - INTERVAL '1 day' THEN streak_days + 1
           ELSE 1
         END,
         last_active_date = CURRENT_DATE
         WHERE id = $1`,
        [userId]
      );
    }

    res.status(201).json(inserted.rows[0]);
  } catch (err) {
    next(err);
  }
});

const calcBatchSchema = z.object({
  mode: z.enum(['squares', 'cubes', 'sqrt', 'cbrt', 'fractions', 'vedic']).default('squares'),
  count: z.coerce.number().int().min(1).max(30).default(10),
});

practiceRouter.get('/calc-gym/batch', (req, res) => {
  const { mode, count } = calcBatchSchema.parse(req.query);
  res.json({ items: generateCalcBatch(mode as CalcMode, count) });
});

const calcSubmitSchema = z.object({
  drillType: z.enum(['squares', 'cubes', 'sqrt', 'cbrt', 'fractions', 'vedic']),
  attempted: z.number().int().min(1),
  correct: z.number().int().min(0),
  avgMs: z.number().int().min(0),
  bestStreak: z.number().int().min(0).default(0),
});

practiceRouter.post('/calc-gym/submit', async (req, res, next) => {
  try {
    const body = calcSubmitSchema.parse(req.body);
    const userId = await getDefaultUserId();
    const inserted = await pool.query(
      `INSERT INTO calc_gym_sessions (user_id, drill_type, attempted, correct, avg_ms, best_streak)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, created_at AS "createdAt"`,
      [userId, body.drillType, body.attempted, body.correct, body.avgMs, body.bestStreak]
    );
    res.status(201).json(inserted.rows[0]);
  } catch (err) {
    next(err);
  }
});

const generateQuestionSchema = z.object({
  generatorKey: z.string().min(1),
  seed: z.string().optional(),
});

practiceRouter.post('/questions/generate', (req, res) => {
  const { generatorKey, seed } = generateQuestionSchema.parse(req.body);
  res.json(generateShortcutQuestion(generatorKey, seed));
});
