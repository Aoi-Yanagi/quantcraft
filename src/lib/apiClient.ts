import { TOPICS, type TopicModule } from '../data/curriculum';

const API_BASE =
  (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env?.VITE_API_URL ??
  'http://localhost:4000/api';

export interface GeneratedPracticeQuestion {
  generatorKey: string;
  question: string;
  answer: string;
  steps: string[];
  difficulty: 'foundation' | 'moderate' | 'advanced';
}

export async function fetchCurriculum(): Promise<{ topics: TopicModule[]; source: 'api' | 'local' }> {
  try {
    const res = await fetch(`${API_BASE}/topics`, { signal: AbortSignal.timeout(2500) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as { topics?: TopicModule[] };
    if (Array.isArray(data.topics) && data.topics.length > 0) {
      return { topics: data.topics, source: 'api' };
    }
  } catch {
    // Graceful fallback when running frontend standalone without backend/Postgres
  }
  return { topics: TOPICS, source: 'local' };
}

export async function syncShortcutMastery(shortcutId: string, mastered: boolean): Promise<void> {
  try {
    await fetch(`${API_BASE}/shortcuts/${encodeURIComponent(shortcutId)}/mastery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mastered }),
      signal: AbortSignal.timeout(2500),
    });
  } catch {
    // Ignore offline error; Zustand state remains responsive
  }
}

export async function generatePracticeQuestion(
  generatorKey: string
): Promise<GeneratedPracticeQuestion> {
  try {
    const res = await fetch(`${API_BASE}/questions/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ generatorKey }),
      signal: AbortSignal.timeout(2500),
    });
    if (res.ok) {
      return (await res.json()) as GeneratedPracticeQuestion;
    }
  } catch {
    // Fall through to deterministic local generator when offline
  }

  return generateLocalFallbackQuestion(generatorKey);
}

export async function submitDailyGridSession(payload: {
  date: string;
  mode: 'add' | 'sub' | 'mixed';
  seed: string;
  matrix: number[][];
  rowTargets: number[];
  colTargets: number[];
  correctCells: number;
  durationMs: number;
}): Promise<void> {
  try {
    await fetch(`${API_BASE}/daily-grid/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(2500),
    });
  } catch {
    // Offline-safe
  }
}

export async function submitCalcGymSession(payload: {
  drillType: 'squares' | 'cubes' | 'sqrt' | 'cbrt' | 'fractions' | 'vedic';
  attempted: number;
  correct: number;
  avgMs: number;
  bestStreak: number;
}): Promise<void> {
  try {
    await fetch(`${API_BASE}/calc-gym/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(2500),
    });
  } catch {
    // Offline-safe
  }
}

function generateLocalFallbackQuestion(generatorKey: string): GeneratedPracticeQuestion {
  const r = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
  if (generatorKey === 'di_percent_change') {
    const base = [6, 7, 8, 9, 12][r(0, 4)];
    const mult = r(5, 14) * 10;
    const a = base * mult;
    const b = (base + 1) * mult;
    const pct = +(100 / base).toFixed(2);
    return {
      generatorKey,
      difficulty: 'moderate',
      question: `RBI Zone A disbursed ₹${a} Cr and Zone B disbursed ₹${b} Cr. By what % is B higher than A?`,
      answer: `${pct}%`,
      steps: [
        `Cancel ${mult}: ${a} : ${b} = ${base} : ${base + 1}.`,
        `Diff = 1 on base ${base} → 1/${base}.`,
        `Recall 1/${base} = ${pct}%.`,
      ],
    };
  }
  if (generatorKey === 'si_ci_diff') {
    const R = [5, 10, 15, 20][r(0, 3)];
    const P = [8000, 12000, 16000, 20000][r(0, 3)];
    const diff = (P * R * R) / 10000;
    return {
      generatorKey,
      difficulty: 'moderate',
      question: `CI − SI difference for 2 years at ${R}% p.a. is ₹${diff}. Find the Principal.`,
      answer: `₹${P.toLocaleString('en-IN')}`,
      steps: [
        `Use 2-year formula: D = P × (R/100)².`,
        `${diff} = P × (${R}/100)² = P × ${R * R}/10000.`,
        `P = ₹${P.toLocaleString('en-IN')}.`,
      ],
    };
  }
  const D = [10, 15, 20][r(0, 2)];
  const P = [20, 25, 35][r(0, 2)];
  const unit = r(10, 25);
  return {
    generatorKey,
    difficulty: 'moderate',
    question: `After a ${D}% discount, profit is ${P}%. If MP = ₹${(100 + P) * unit}, find CP.`,
    answer: `₹${(100 - D) * unit}`,
    steps: [
      `CP / MP = (100 − ${D}) / (100 + ${P}) = ${100 - D} / ${100 + P}.`,
      `${100 + P} units = ₹${(100 + P) * unit} → 1 unit = ₹${unit}.`,
      `CP = ${100 - D} × ₹${unit} = ₹${(100 - D) * unit}.`,
    ],
  };
}
