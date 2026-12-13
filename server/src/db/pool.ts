import { Pool } from 'pg';

const connectionString =
  process.env.DATABASE_URL ?? 'postgres://quantcraft:quantcraft_dev@localhost:5432/quantcraft';

export const pool = new Pool({
  connectionString,
  max: 10,
  idleTimeoutMillis: 30_000,
});

const DEFAULT_EMAIL = process.env.DEFAULT_USER_EMAIL ?? 'aspirant@quantcraft.app';

export async function getDefaultUserId(): Promise<string> {
  const existing = await pool.query<{ id: string }>(
    'SELECT id FROM users WHERE email = $1 LIMIT 1',
    [DEFAULT_EMAIL]
  );
  if (existing.rows[0]) return existing.rows[0].id;

  const created = await pool.query<{ id: string }>(
    `INSERT INTO users (email, display_name)
     VALUES ($1, 'RBI Aspirant')
     ON CONFLICT (email) DO UPDATE SET email = EXCLUDED.email
     RETURNING id`,
    [DEFAULT_EMAIL]
  );
  return created.rows[0].id;
}
