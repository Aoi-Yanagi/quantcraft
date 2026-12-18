import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from './pool.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const repoRoot = resolve(__dirname, '../../..');

async function runSqlFile(relativePath: string): Promise<void> {
  const fullPath = resolve(repoRoot, relativePath);
  const sql = await readFile(fullPath, 'utf-8');
  console.log(`→ Executing ${relativePath}...`);
  await pool.query(sql);
  console.log(`✓ Completed ${relativePath}`);
}

async function seedAdminAccount(): Promise<void> {
  const adminEmail = (process.env.ADMIN_EMAIL ?? 'admin@quantcraft.app').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME ?? 'Admin';

  if (!adminPassword || adminPassword.length < 8) {
    console.warn(
      '⚠ ADMIN_PASSWORD not set (or < 8 chars) in server/.env — skipping admin password bootstrap.'
    );
    return;
  }

  const passwordHash = await bcrypt.hash(adminPassword, 12);
  await pool.query(
    `INSERT INTO users (email, display_name, role, password_hash, exam_track, streak_days, last_active_date)
     VALUES ($1, $2, 'admin', $3, 'RBI Grade B', 1, CURRENT_DATE)
     ON CONFLICT (email) DO UPDATE SET
       display_name = EXCLUDED.display_name,
       role = 'admin',
       password_hash = EXCLUDED.password_hash`,
    [adminEmail, adminName, passwordHash]
  );

  console.log(`✓ Administrator account ready: ${adminEmail}`);
}

async function main(): Promise<void> {
  try {
    await runSqlFile('database/migrations/001_init_quantcraft.sql');
    await runSqlFile('database/migrations/003_auth_admin.sql');
    await runSqlFile('database/migrations/004_current_affairs.sql');
    await runSqlFile('database/seeds/002_seed_topics_and_shortcuts.sql');
    await seedAdminAccount();

    const [topicsRes, shortcutsRes] = await Promise.all([
      pool.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM topics'),
      pool.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM shortcuts'),
    ]);

    console.log(
      `\nPostgreSQL ready: ${topicsRes.rows[0]?.count ?? '0'} topics, ${shortcutsRes.rows[0]?.count ?? '0'} shortcuts seeded.`
    );
  } catch (err) {
    console.error('Database setup failed:', err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

void main();