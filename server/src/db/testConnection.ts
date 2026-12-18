import 'dotenv/config';
import { pool } from './pool.js';

const REQUIRED_TABLES = [
  'users',
  'topics',
  'shortcuts',
  'user_shortcut_progress',
  'daily_grid_sessions',
  'calc_gym_sessions',
  'practice_attempts',
] as const;

async function main(): Promise<void> {
  try {
    const start = Date.now();
    const meta = await pool.query<{ db: string; version: string }>(
      'SELECT current_database() AS db, version() AS version'
    );
    const latencyMs = Date.now() - start;

    const tablesRes = await pool.query<{ table_name: string }>(
      `SELECT table_name
       FROM information_schema.tables
       WHERE table_schema = 'public'`
    );
    const foundTables = new Set(tablesRes.rows.map((r) => r.table_name));
    const missingTables = REQUIRED_TABLES.filter((t) => !foundTables.has(t));

    const [topicsRes, shortcutsRes, viewRes] = await Promise.all([
      pool.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM topics'),
      pool.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM shortcuts'),
      pool.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM v_user_topic_readiness'),
    ]);

    const topicCount = Number(topicsRes.rows[0]?.count ?? 0);
    const shortcutCount = Number(shortcutsRes.rows[0]?.count ?? 0);
    const viewRows = Number(viewRes.rows[0]?.count ?? 0);

    console.log('=== QuantCraft Neon PostgreSQL Health Check ===');
    console.log(`Database : ${meta.rows[0]?.db ?? 'unknown'}`);
    console.log(`Latency  : ${latencyMs} ms`);
    console.log(`Version  : ${(meta.rows[0]?.version ?? '').split(',')[0]}`);
    console.log(`Tables   : ${REQUIRED_TABLES.length - missingTables.length}/${REQUIRED_TABLES.length} present`);
    console.log(`Topics   : ${topicCount} (expected 16)`);
    console.log(`Shortcuts: ${shortcutCount} (expected 48)`);
    console.log(`Readiness: ${viewRows} rows in v_user_topic_readiness`);

    if (missingTables.length > 0 || topicCount !== 16 || shortcutCount !== 48) {
      if (missingTables.length > 0) {
        console.error(`Missing tables: ${missingTables.join(', ')}`);
      }
      console.error('FAILED: Run `npm run db:setup` first.');
      process.exitCode = 1;
      return;
    }

    console.log('\nPASS: Neon PostgreSQL is connected, migrated, and seeded.');
  } catch (err) {
    console.error('FAILED: Could not connect to PostgreSQL:', err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

void main();