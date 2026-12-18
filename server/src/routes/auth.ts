import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db/pool.js';
import {
  requireAuth,
  signAccessToken,
  type AuthenticatedRequest,
} from '../middleware/auth.js';

export const authRouter = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const normalizedEmail = email.trim().toLowerCase();

    const userRes = await pool.query<{
      id: string;
      email: string;
      displayName: string;
      role: 'admin' | 'user';
      examTrack: string;
      theme: string;
      dailyDrillGoal: number;
      streakDays: number;
      passwordHash: string | null;
    }>(
      `SELECT
         id,
         email,
         display_name AS "displayName",
         role,
         exam_track AS "examTrack",
         theme,
         daily_drill_goal AS "dailyDrillGoal",
         streak_days AS "streakDays",
         password_hash AS "passwordHash"
       FROM users
       WHERE email = $1
       LIMIT 1`,
      [normalizedEmail]
    );

    const user = userRes.rows[0];
    if (!user || !user.passwordHash) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const token = signAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        role: user.role,
        examTrack: user.examTrack,
        theme: user.theme,
        dailyDrillGoal: user.dailyDrillGoal,
        streakDays: user.streakDays,
      },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/me', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.authUser?.userId;
    const result = await pool.query(
      `SELECT
         id,
         email,
         display_name AS "displayName",
         role,
         exam_track AS "examTrack",
         theme,
         daily_drill_goal AS "dailyDrillGoal",
         streak_days AS "streakDays"
       FROM users
       WHERE id = $1
       LIMIT 1`,
      [userId]
    );

    if (!result.rows[0]) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({ user: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

const updateProfileSchema = z.object({
  displayName: z.string().min(1).max(80).optional(),
  examTrack: z.enum(['RBI Grade B', 'RBI Assistant', 'SBI / IBPS PO']).optional(),
  theme: z.enum(['light', 'dark']).optional(),
  dailyDrillGoal: z.number().int().min(5).max(500).optional(),
});

authRouter.patch('/profile', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const body = updateProfileSchema.parse(req.body);
    const userId = req.authUser?.userId;

    const result = await pool.query(
      `UPDATE users
       SET
         display_name = COALESCE($2, display_name),
         exam_track = COALESCE($3, exam_track),
         theme = COALESCE($4, theme),
         daily_drill_goal = COALESCE($5, daily_drill_goal)
       WHERE id = $1
       RETURNING
         id,
         email,
         display_name AS "displayName",
         role,
         exam_track AS "examTrack",
         theme,
         daily_drill_goal AS "dailyDrillGoal",
         streak_days AS "streakDays"`,
      [
        userId,
        body.displayName ?? null,
        body.examTrack ?? null,
        body.theme ?? null,
        body.dailyDrillGoal ?? null,
      ]
    );

    res.json({ user: result.rows[0] });
  } catch (err) {
    next(err);
  }
});