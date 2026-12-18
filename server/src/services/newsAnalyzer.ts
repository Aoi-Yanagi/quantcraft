import type { NewsCategory } from './newsFeeds.js';

export interface AnalyzedBullet {
  title: string;
  category: NewsCategory;
  bulletSummary: string;
  examHook: string;
  mode: 'gemini' | 'extractive';
}

const CATEGORY_KEYWORDS: Record<NewsCategory, RegExp> = {
  banking: /\b(rbi|repo rate|crr|slr|npa|sbi|hdfc|icici|upi|npci|basel|scheduled bank|mpc|liquidity)\b/i,
  financial: /\b(sebi|gdp|inflation|cpi|wpi|fiscal|budget|sensex|nifty|forex|bond|rupee|crore|billion|imf|world bank)\b/i,
  appointments: /\b(appointed|chairman|governor|ceo|md|committee|award|index|rank|summit|report)\b/i,
  international: /\b(un|g20|brics|usa|china|europe|uk|japan|global|bilateral|treaty|nato|who)\b/i,
  national: /\b(india|parliament|cabinet|ministry|supreme court|state|scheme|yojana|isro|defence)\b/i,
};

function inferCategory(text: string): NewsCategory {
  const order: NewsCategory[] = [
    'banking',
    'financial',
    'appointments',
    'international',
    'national',
  ];
  for (const cat of order) {
    if (CATEGORY_KEYWORDS[cat].test(text)) return cat;
  }
  return 'national';
}

function stripHtmlToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function fetchArticleTextFromUrl(url: string): Promise<{ text: string; pageTitle?: string }> {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'QuantCraft-CA-Analyzer/1.0' },
    signal: AbortSignal.timeout(7000),
  });
  if (!res.ok) {
    throw new Error(`Could not fetch article URL (HTTP ${res.status})`);
  }
  const html = await res.text();
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const pageTitle = titleMatch ? stripHtmlToText(titleMatch[1]).slice(0, 140) : undefined;
  const paragraphs = (html.match(/<p\b[^>]*>[\s\S]*?<\/p>/gi) ?? [])
    .map((p) => stripHtmlToText(p))
    .filter((p) => p.length > 45);

  const combined = paragraphs.length > 0 ? paragraphs.join(' ') : stripHtmlToText(html);
  return { text: combined.slice(0, 6000), pageTitle };
}

function scoreSentence(sentence: string, idx: number): number {
  let score = idx < 3 ? 3 : 0;
  if (/(\d+%|\u20B9|\$|crore|lakh|billion|million|bps|202\d)/i.test(sentence)) score += 4;
  if (/(rbi|sebi|nabard|ministry|cabinet|imf|world bank|upi|gdp|cpi|launched|approved|signed)/i.test(sentence)) {
    score += 3;
  }
  if (sentence.length >= 60 && sentence.length <= 240) score += 2;
  return score;
}

function extractiveAnalyze(
  rawText: string,
  providedTitle?: string,
  providedCategory?: NewsCategory
): AnalyzedBullet {
  const clean = rawText.replace(/\s+/g, ' ').trim();
  const sentences = clean
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 30);

  const scored = sentences.map((sentence, idx) => ({
    sentence,
    idx,
    score: scoreSentence(sentence, idx),
  }));

  const top = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .sort((a, b) => a.idx - b.idx)
    .map((x) => x.sentence);

  const bulletSummary =
    top.length > 0 ? top.join(' ') : clean.slice(0, 360);

  const title =
    providedTitle?.trim() ||
    (sentences[0] ? sentences[0].slice(0, 96).replace(/[.?!]+$/, '') : 'Current Affairs Note');

  const category = providedCategory ?? inferCategory(`${title} ${bulletSummary}`);

  const statMatches = bulletSummary.match(
    /(\u20B9[\d,.]+\s*(?:crore|lakh|trillion)?|\d+(?:\.\d+)?%|\d+\s*bps|RBI|SEBI|NABARD|IMF|World Bank)/gi
  );
  const uniqueHooks = Array.from(new Set((statMatches ?? []).map((m) => m.trim()))).slice(0, 4);
  const examHook =
    uniqueHooks.length > 0
      ? `Key exam anchors: ${uniqueHooks.join(' · ')}`
      : `Tag for ${category.toUpperCase()} revision (Who / What / Statutory Body).`;

  return {
    title,
    category,
    bulletSummary,
    examHook,
    mode: 'extractive',
  };
}

async function tryGeminiAnalyze(
  rawText: string,
  providedTitle?: string,
  providedCategory?: NewsCategory
): Promise<AnalyzedBullet | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const prompt = [
    'You are an RBI Grade B & SBI PO Current Affairs editor.',
    'Analyze the news below and return ONLY valid JSON with keys:',
    '{"title": string (<= 90 chars), "category": "financial"|"national"|"international"|"banking"|"appointments", "bulletSummary": string (strictly 2 to 3 crisp, fact-dense sentences with figures/dates/bodies), "examHook": string (1 short line of static GK / likely exam question angle)}.',
    providedTitle ? `Suggested headline: ${providedTitle}` : '',
    providedCategory ? `Preferred category: ${providedCategory}` : '',
    `News content:\n${rawText.slice(0, 4500)}`,
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
        }),
        signal: AbortSignal.timeout(12_000),
      }
    );
    if (!res.ok) return null;

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;

    const parsed = JSON.parse(text) as Partial<AnalyzedBullet>;
    if (!parsed.bulletSummary) return null;

    const validCats: NewsCategory[] = [
      'financial',
      'national',
      'international',
      'banking',
      'appointments',
    ];
    const cat =
      parsed.category && validCats.includes(parsed.category)
        ? parsed.category
        : (providedCategory ?? inferCategory(parsed.bulletSummary));

    return {
      title: parsed.title?.trim() || providedTitle?.trim() || 'Current Affairs Digest',
      category: cat,
      bulletSummary: parsed.bulletSummary.trim(),
      examHook: parsed.examHook?.trim() || 'Review key figures & implementing body.',
      mode: 'gemini',
    };
  } catch {
    return null;
  }
}

export async function analyzeNewsToBullet(input: {
  text?: string;
  url?: string;
  title?: string;
  category?: NewsCategory;
}): Promise<AnalyzedBullet> {
  let content = input.text?.trim() ?? '';
  let resolvedTitle = input.title?.trim();

  if (!content && input.url) {
    const fetched = await fetchArticleTextFromUrl(input.url);
    content = fetched.text;
    if (!resolvedTitle && fetched.pageTitle) {
      resolvedTitle = fetched.pageTitle;
    }
  }

  if (content.length < 20) {
    throw new Error('Please paste at least 20 characters of news text or a readable article URL.');
  }

  const aiResult = await tryGeminiAnalyze(content, resolvedTitle, input.category);
  if (aiResult) return aiResult;

  return extractiveAnalyze(content, resolvedTitle, input.category);
}