import { Router } from 'express';
import { z } from 'zod';
import { getDefaultUserId, pool } from '../db/pool.js';

export const curriculumRouter = Router();

curriculumRouter.get('/topics', async (_req, res, next) => {
  try {
    const userId = await getDefaultUserId();
    const topicsRes = await pool.query(
      `SELECT id, rank, tier, name, rbi_weight AS "rbiWeight", bank_weight AS "bankWeight", tagline
       FROM topics
       ORDER BY rank ASC`
    );

    const shortcutsRes = await pool.query(
      `SELECT
         s.id,
         s.topic_id AS "topicId",
         s.title,
         s.difficulty,
         s.trad_time_sec AS "tradTimeSec",
         s.fast_time_sec AS "fastTimeSec",
         s.exam_cue AS "cue",
         s.shortcut_rule AS "rule",
         s.example_question AS "exampleQuestion",
         s.example_steps AS "exampleSteps",
         s.generator_key AS "generatorKey",
         s.tags,
         COALESCE(usp.mastered, FALSE) AS mastered
       FROM shortcuts s
       LEFT JOIN user_shortcut_progress usp
         ON usp.shortcut_id = s.id AND usp.user_id = $1
       ORDER BY s.topic_id, s.priority_order ASC`,
      [userId]
    );

    const byTopic = new Map<string, unknown[]>();
    for (const row of shortcutsRes.rows) {
      const list = byTopic.get(row.topicId) ?? [];
      list.push({
        id: row.id,
        title: row.title,
        difficulty: row.difficulty,
        tradTime: `${row.tradTimeSec}s`,
        fastTime: `${row.fastTimeSec}s`,
        cue: row.cue,
        rule: row.rule,
        exampleQuestion: row.exampleQuestion,
        exampleSteps: row.exampleSteps,
        generatorKey: row.generatorKey,
        tags: row.tags,
        mastered: row.mastered,
      });
      byTopic.set(row.topicId, list);
    }

    const topics = topicsRes.rows.map((t) => ({
      ...t,
      shortcuts: byTopic.get(t.id) ?? [],
    }));

    res.json({ topics });
  } catch (err) {
    next(err);
  }
});

const masteryBodySchema = z.object({
  mastered: z.boolean(),
  confidenceScore: z.number().int().min(0).max(100).optional(),
});

curriculumRouter.post('/shortcuts/:id/mastery', async (req, res, next) => {
  try {
    const parsed = masteryBodySchema.parse(req.body);
    const userId = await getDefaultUserId();
    const shortcutId = req.params.id;

    const result = await pool.query(
      `INSERT INTO user_shortcut_progress (user_id, shortcut_id, mastered, confidence_score, times_practiced, next_review_at)
       VALUES ($1, $2, $3, $4, 1, CASE WHEN $3 THEN NOW() + INTERVAL '14 days' ELSE NOW() + INTERVAL '1 day' END)
       ON CONFLICT (user_id, shortcut_id) DO UPDATE SET
         mastered = EXCLUDED.mastered,
         confidence_score = COALESCE($4, user_shortcut_progress.confidence_score),
         times_practiced = user_shortcut_progress.times_practiced + 1,
         next_review_at = CASE WHEN EXCLUDED.mastered THEN NOW() + INTERVAL '14 days' ELSE NOW() + INTERVAL '1 day' END
       RETURNING shortcut_id AS "shortcutId", mastered, confidence_score AS "confidenceScore"`,
      [userId, shortcutId, parsed.mastered, parsed.confidenceScore ?? (parsed.mastered ? 90 : 40)]
    );

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});
