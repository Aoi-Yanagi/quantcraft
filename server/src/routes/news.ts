import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db/pool.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { getCategorizedNews, type NewsCategory } from '../services/newsFeeds.js';
import { analyzeNewsToBullet } from '../services/newsAnalyzer.js';

export const newsRouter = Router();

const categoryEnum = z.enum([
  'financial',
  'national',
  'international',
  'banking',
  'appointments',
]);

const feedQuerySchema = z.object({
  category: z.union([z.literal('all'), categoryEnum]).default('all'),
  refresh: z.enum(['true', 'false']).optional(),
});

newsRouter.get('/feed', requireAuth, async (req, res, next) => {
  try {
    const { category, refresh } = feedQuerySchema.parse(req.query);
    const data = await getCategorizedNews(category, refresh === 'true');
    res.json(data);
  } catch (err) {
    next(err);
  }
});

const analyzeSchema = z
  .object({
    text: z.string().max(12000).optional(),
    url: z.string().url().optional(),
    title: z.string().max(160).optional(),
    category: categoryEnum.optional(),
  })
  .refine((d) => Boolean(d.text?.trim() || d.url?.trim()), {
    message: 'Provide either news text or an article URL to analyze.',
  });

newsRouter.post('/analyze', requireAuth, async (req, res, next) => {
  try {
    const body = analyzeSchema.parse(req.body);
    const result = await analyzeNewsToBullet({
      text: body.text,
      url: body.url,
      title: body.title,
      category: body.category as NewsCategory | undefined,
    });
    res.json(result);
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('Please paste')) {
      res.status(400).json({ error: err.message });
      return;
    }
    next(err);
  }
});

newsRouter.get('/notes', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.authUser?.userId;
    const catParam = typeof req.query.category === 'string' ? req.query.category : 'all';

    const result =
      catParam !== 'all'
        ? await pool.query(
            `SELECT
               id,
               title,
               category,
               bullet_summary AS "bulletSummary",
               exam_hook AS "examHook",
               source_url AS "sourceUrl",
               created_at AS "createdAt"
             FROM current_affairs_notes
             WHERE user_id = $1 AND category = $2
             ORDER BY created_at DESC
             LIMIT 100`,
            [userId, catParam]
          )
        : await pool.query(
            `SELECT
               id,
               title,
               category,
               bullet_summary AS "bulletSummary",
               exam_hook AS "examHook",
               source_url AS "sourceUrl",
               created_at AS "createdAt"
             FROM current_affairs_notes
             WHERE user_id = $1
             ORDER BY created_at DESC
             LIMIT 100`,
            [userId]
          );

    res.json({ notes: result.rows });
  } catch (err) {
    next(err);
  }
});

const createNoteSchema = z.object({
  title: z.string().min(2).max(180),
  category: categoryEnum,
  bulletSummary: z.string().min(10).max(2000),
  examHook: z.string().max(400).optional(),
  sourceUrl: z.string().url().optional().or(z.literal('')),
});

newsRouter.post('/notes', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const body = createNoteSchema.parse(req.body);
    const userId = req.authUser?.userId;

    const inserted = await pool.query(
      `INSERT INTO current_affairs_notes
         (user_id, title, category, bullet_summary, exam_hook, source_url)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING
         id,
         title,
         category,
         bullet_summary AS "bulletSummary",
         exam_hook AS "examHook",
         source_url AS "sourceUrl",
         created_at AS "createdAt"`,
      [
        userId,
        body.title.trim(),
        body.category,
        body.bulletSummary.trim(),
        body.examHook?.trim() || null,
        body.sourceUrl?.trim() || null,
      ]
    );

    res.status(201).json({ note: inserted.rows[0] });
  } catch (err) {
    next(err);
  }
});

newsRouter.delete('/notes/:id', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.authUser?.userId;
    const noteId = String(req.params.id);

    const deleted = await pool.query(
      `DELETE FROM current_affairs_notes
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [noteId, userId]
    );

    if (!deleted.rows[0]) {
      res.status(404).json({ error: 'Note not found' });
      return;
    }

    res.json({ deletedId: deleted.rows[0].id });
  } catch (err) {
    next(err);
  }
});