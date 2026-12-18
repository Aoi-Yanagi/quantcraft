import { TOPICS, type TopicModule } from '../data/curriculum';

const env = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string; DEV?: boolean } }).env;
const API_BASE = env?.VITE_API_URL ?? (env?.DEV ? 'http://localhost:4000/api' : '/api');

const TOKEN_STORAGE_KEY = 'quantcraft-auth-token';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  role: 'admin' | 'user';
  examTrack: 'RBI Grade B' | 'RBI Assistant' | 'SBI / IBPS PO';
  theme: 'light' | 'dark';
  dailyDrillGoal: number;
  streakDays: number;
}

export interface GeneratedPracticeQuestion {
  generatorKey: string;
  question: string;
  answer: string;
  steps: string[];
  difficulty: 'foundation' | 'moderate' | 'advanced';
}

export type NewsCategory =
  | 'financial'
  | 'banking'
  | 'national'
  | 'international'
  | 'appointments';

export type AiProviderMode = 'gemini' | 'groq' | 'openrouter';

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  link: string;
  source: string;
  category: NewsCategory;
  publishedAt: string;
}

export interface NewsFeedPayload {
  items: NewsItem[];
  updatedAt: string;
  categorizedBy?: AiProviderMode | 'rules';
  sourceMode?: 'gnews' | 'newsdata' | 'rss';
}

export interface AnalyzedBullet {
  title: string;
  category: NewsCategory;
  bulletSummary: string;
  examHook: string;
  mode: AiProviderMode | 'extractive';
}

export interface SavedCurrentAffairsNote {
  id: string;
  title: string;
  category: NewsCategory;
  bulletSummary: string;
  examHook: string | null;
  sourceUrl: string | null;
  createdAt: string;
}

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function authHeaders(extra?: Record<string, string>): Record<string, string> {
  const token = getStoredToken();
  return {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
}

export async function loginUser(
  email: string,
  password: string
): Promise<{ token: string; user: AuthUser }> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const data = (await res.json().catch(() => ({}))) as {
    token?: string;
    user?: AuthUser;
    error?: string;
  };

  if (!res.ok || !data.token || !data.user) {
    throw new Error(data.error ?? 'Invalid email or password');
  }

  return { token: data.token, user: data.user };
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  const token = getStoredToken();
  if (!token) return null;

  try {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: authHeaders(),
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { user?: AuthUser };
    return data.user ?? null;
  } catch {
    return null;
  }
}

export async function updateUserProfile(
  patch: Partial<Pick<AuthUser, 'displayName' | 'examTrack' | 'theme' | 'dailyDrillGoal'>>
): Promise<AuthUser | null> {
  try {
    const res = await fetch(`${API_BASE}/auth/profile`, {
      method: 'PATCH',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(patch),
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { user?: AuthUser };
    return data.user ?? null;
  } catch {
    return null;
  }
}

export async function fetchCurriculum(): Promise<{
  topics: TopicModule[];
  source: 'api' | 'local';
}> {
  try {
    const res = await fetch(`${API_BASE}/topics`, {
      headers: authHeaders(),
      signal: AbortSignal.timeout(2500),
    });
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
      headers: authHeaders({ 'Content-Type': 'application/json' }),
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
      headers: authHeaders({ 'Content-Type': 'application/json' }),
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
      headers: authHeaders({ 'Content-Type': 'application/json' }),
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
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(2500),
    });
  } catch {
    // Offline-safe
  }
}

export async function fetchNewsFeed(
  category: NewsCategory | 'all' = 'all',
  refresh = false
): Promise<NewsFeedPayload> {
  const params = new URLSearchParams({
    category,
    ...(refresh ? { refresh: 'true' } : {}),
  });
  const res = await fetch(`${API_BASE}/news/feed?${params.toString()}`, {
    headers: authHeaders(),
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) {
    throw new Error(`Unable to load news feed (HTTP ${res.status})`);
  }
  return (await res.json()) as NewsFeedPayload;
}

export async function analyzeNewsArticle(payload: {
  text?: string;
  url?: string;
  title?: string;
  category?: NewsCategory;
}): Promise<AnalyzedBullet> {
  const res = await fetch(`${API_BASE}/news/analyze`, {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15000),
  });

  const data = (await res.json().catch(() => ({}))) as Partial<AnalyzedBullet> & {
    error?: string;
  };
  if (!res.ok || !data.bulletSummary) {
    throw new Error(data.error ?? 'Could not analyze article');
  }

  return data as AnalyzedBullet;
}

export async function fetchSavedNewsNotes(
  category: NewsCategory | 'all' = 'all'
): Promise<SavedCurrentAffairsNote[]> {
  const params = new URLSearchParams({ category });
  const res = await fetch(`${API_BASE}/news/notes?${params.toString()}`, {
    headers: authHeaders(),
    signal: AbortSignal.timeout(4000),
  });
  if (!res.ok) {
    throw new Error('Sign in as Administrator to load saved notes');
  }
  const data = (await res.json()) as { notes?: SavedCurrentAffairsNote[] };
  return data.notes ?? [];
}

export async function saveCurrentAffairsNote(payload: {
  title: string;
  category: NewsCategory;
  bulletSummary: string;
  examHook?: string;
  sourceUrl?: string;
}): Promise<SavedCurrentAffairsNote> {
  const res = await fetch(`${API_BASE}/news/notes`, {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(4000),
  });
  const data = (await res.json().catch(() => ({}))) as {
    note?: SavedCurrentAffairsNote;
    error?: string;
  };
  if (!res.ok || !data.note) {
    throw new Error(data.error ?? 'Could not save note');
  }
  return data.note;
}

export async function deleteCurrentAffairsNote(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/news/notes/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(),
    signal: AbortSignal.timeout(4000),
  });
  if (!res.ok) {
    throw new Error('Could not delete note');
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