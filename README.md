# QuantCraft — RBI & Bank Exam Mastery Studio

**QuantCraft** is a personal Quantitative Aptitude and Current Affairs study studio built specifically for **RBI Grade B, RBI Assistant, and SBI/IBPS PO & Clerk** preparation. It combines a **Tactile Spatial Glass** interface (light & dark themes, spring-driven interactions, auto-contracting mobile/desktop floating dock) with procedural speed drills, a 16-topic RBI-first shortcut library, and a PostgreSQL-backed progress engine.

---

## Core Features

### Implemented
- **Daily 4×4 Calculation Matrix (`/grid`)**: Deterministic daily 16-number speed grid (Rows, Columns, Diagonals, and `+ − + −` alternating modes) with timer and session tracking.
- **Calculation Gym (`/calc`)**: Procedural speed drills for Squares (`1–50`), Cubes (`1–30`), Square Roots, Cube Roots, Fractions-to-Percentages, and Vedic Multiplication with mental shortcut hints.
- **16-Topic RBI-First Shortcut Library (`/shortcuts`)**: Priority-ranked across Tiers 1–3 (`48` seeded exam shortcuts in PostgreSQL), featuring:
  - Progressive **step-by-step worked example expansion** (`Expand Step 1 / Next Step`, `Show All Steps / Hide Steps`, progress bar).
  - **Practice Similar Q** procedural generator linked to the backend engine.
  - Mastery tracking persisted to PostgreSQL (with automatic offline fallback).
- **Tactile Spatial Glass UX**:
  - Floating sidebar, shared-element card expansion (`layoutId`), springy icon-origin **Command Palette (`⌘K`)**, and an auto-contracting bottom floating dock.
  - **Dark ↔ Light Theme** with View Transitions API radial spread originating from the theme icon, plus High-Contrast and `prefers-reduced-motion` support.

### Planned Roadmap (Upcoming Parts)
1. **Part 2 — Administrator Account & Auth**: Bootstrap single-user Admin account (`bcrypt` + JWT), login screen, and protected profile API routes.
2. **Part 3 — Vercel + Managed Postgres Deployment**: Convert Express routes to Vercel Serverless Functions (`/api/*`) connected to Neon/Supabase PostgreSQL so the full app runs on Vercel for mobile & desktop access (no Docker needed).
3. **Part 4 — Live Current Affairs News Stack**: Continuously updating categorized side/mobile rail (**Financial / RBI**, **National**, **International**, **Banking & Economy**, **Reports & Appointments**).
4. **Part 5 — Current Affairs Bullet Analyzer**: Paste any news article or URL to distill a crisp **2–3 sentence RBI/Bank exam-ready bullet** and save it directly to your profile.

---

## Quick Start (Local Development)

### Frontend Only (Instant Offline Mode)
```bash
npm install
npm run dev          # http://localhost:5173
```

### Full Stack (With PostgreSQL + API)
```bash
# 1. Start PostgreSQL (either via Neon/Supabase DATABASE_URL or optional local Docker)
docker compose up -d

# 2. Start the Express API (port 4000)
cd server
cp .env.example .env
npm install
npm run dev

# 3. Start the Vite Frontend (port 5173)
cd ..
npm install
npm run dev
```

### Quality Checks
```bash
# Frontend checks
npm run typecheck    # tsc --noEmit
npm run lint         # ESLint 9 flat config
npm run build        # tsc --noEmit && vite build

# Backend checks
cd server
npm run typecheck
npm run build
```

---

## Documentation
- See **[ARCHITECTURE.md](https://www.google.com/search?q=./ARCHITECTURE.md)** for the complete folder tree, file-by-file inventory, environment variable reference, tech stack breakdown per tier, and ESLint/TypeScript coding rules.
