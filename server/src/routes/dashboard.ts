import { Router } from 'express';
import { getDefaultUserId, pool } from '../db/pool.js';

export const dashboardRouter = Router();

dashboardRouter.get('/summary', async (_req, res, next) => {
  try {
    const userId = await getDefaultUserId();
    const [userRes, readinessRes, gridCountRes, gymCountRes] = await Promise.all([
      pool.query(
        `SELECT display_name AS "displayName", exam_track AS "examTrack", streak_days AS "streakDays"
         FROM users WHERE id = $1`,
        [userId]
      ),
      pool.query(
        `SELECT topic_id AS "topicId", rank, tier, topic_name AS "topicName",
                total_shortcuts AS "totalShortcuts",
                mastered_shortcuts AS "masteredShortcuts",
                mastery_pct AS "masteryPct"
         FROM v_user_topic_readiness
         WHERE user_id = $1
         ORDER BY rank ASC`,
        [userId]
      ),
      pool.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM daily_grid_sessions WHERE user_id = $1 AND completed = TRUE`,
        [userId]
      ),
      pool.query<{ total: string }>(
        `SELECT COALESCE(SUM(correct), 0)::text AS total FROM calc_gym_sessions WHERE user_id = $1`,
        [userId]
      ),
    ]);

    const user = userRes.rows[0] ?? {
      displayName: 'RBI Aspirant',
      examTrack: 'RBI Grade B',
      streakDays: 0,
    };

    res.json({
      user,
      drillsSolved: Number(gridCountRes.rows[0]?.count ?? 0) + Number(gymCountRes.rows[0]?.total ?? 0),
      readiness: readinessRes.rows,
    });
  } catch (err) {
    next(err);
  }
});
