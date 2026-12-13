# QuantCraft — Tactile Spatial Glass (RBI & Bank Quant Mastery)

Full-stack Quantitative Aptitude mastery platform prioritized for **RBI Grade B / RBI Assistant** and **SBI/IBPS PO & Clerk**, built with a Tactile Spatial Glass frontend, PostgreSQL 16 curriculum & analytics schema, and a TypeScript procedural generator API.

## Quick Start

### 1. Start PostgreSQL 16 (Auto-Migrates Schema + Seeds 16 Topics & 48 Shortcuts)
```bash
docker compose up -d
```

### 2. Start the Backend API (`http://localhost:4000`)
```bash
cd server
cp .env.example .env
npm install
npm run dev
```

### 3. Start the Tactile Spatial Glass Frontend (`http://localhost:5173`)
```bash
npm install
npm run dev
```

> **Offline-ready:** If you start the frontend before PostgreSQL/Express, it seamlessly runs in Local Offline Mode and automatically switches to **PostgreSQL Live** once the backend is running.

## Architecture Overview
- `database/migrations/001_init_quantcraft.sql` — Normalized PostgreSQL 16 schema (`users`, `topics`, `shortcuts`, `user_shortcut_progress`, `daily_grid_sessions`, `calc_gym_sessions`, `practice_attempts`, plus `v_user_topic_readiness` view).
- `database/seeds/002_seed_topics_and_shortcuts.sql` — Idempotent seed data for all **16 priority-ranked topics** and **48 exam-tested shortcuts** (3 per topic) with multi-step JSONB worked examples.
- `server/src/generators/index.ts` — Deterministic seeded generators for the Daily 4×4 Matrix, 6 Calc Gym drills, and 13 RBI/Bank shortcut question templates.
- `server/src/routes/` — Express + Zod API endpoints (`/api/topics`, `/api/shortcuts/:id/mastery`, `/api/daily-grid`, `/api/calc-gym/batch`, `/api/questions/generate`, `/api/dashboard/summary`).
- `src/lib/apiClient.ts` — Typed frontend client wired into `ShortcutsWorkspace` and `ShortcutStepCard` (including live **Practice Similar Q** generation).
