import { extractJsonObject, generateWithAI, type AiProviderName } from './aiProvider.js';
import type { NewsCategory } from './newsFeeds.js';

export interface AnalyzedBullet {
  title: string;
  category: NewsCategory;
  bulletSummary: string;
  examHook: string;
  mode: AiProviderName | 'extractive';
}

const VALID_CATEGORIES = new Set<NewsCategory>([
  'banking',
  'financial',
  'national',
  'international',
  'appointments',
]);

const CATEGORY_KEYWORDS: Record<NewsCategory, RegExp> = {
  appointments: /\b(appointed|chairman|chairperson|governor|ceo|md|takes charge|sworn in|elected)\b/i,
  banking: /\b(rbi|repo rate|crr|slr|npa|sbi|hdfc|icici|upi|npci|basel|scheduled bank|mpc|sebi|nabard)\b/i,
  financial: /\b(gdp|inflation|cpi|wpi|fiscal|budget|sensex|nifty|forex|bond|rupee|crore|billion|imf|world bank|gst)\b/i,
  international: /\b(un|g20|brics|usa|china|europe|uk|japan|global|bilateral|treaty|nato|who|russia|ukraine)\b/i,
  national: /\b(india|parliament|cabinet|ministry|supreme court|state|scheme|yojana|isro|defence)\b/i,
};

function inferCategory(text: string): NewsCategory {
  const order: NewsCategory[] = [
    'appointments',
    'banking',
    'financial',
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
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchArticleTextFromUrl(url: string): Promise<{ text: string; pageTitle?: string }> {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'QuantCraft-CA-Analyzer/2.0' },
    signal: AbortSignal.timeout(7000),
  });
  if (!res.ok) {
    throw new Error(`Could not fetch article (HTTP ${res.status})`);
  }
  const html = await res.text();
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const pageTitle = titleMatch ? stripHtmlToText(titleMatch[1]).slice(0, 140) : undefined;

  const paragraphs = html.match(/<p\b[^>]*>[\s\S]*?<\/p>/gi) ?? [];
  const joined = paragraphs
    .map((p) => stripHtmlToText(p))
    .filter((p) => p.length > 45)
    .slice(0, 14)
    .join(' ');

  return {
    text: joined || stripHtmlToText(html).slice(0, 3000),
    pageTitle,
  };
}

function extractiveBullet(
  rawText: string,
  titleHint?: string,
  categoryHint?: NewsCategory
): AnalyzedBullet {
  const cleaned = rawText.replace(/\s+/g, ' ').trim();
  const sentences = cleaned
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 25 && s.length <= 320);

  const scored = sentences.map((sentence, idx) => {
    let score = idx === 0 ? 4 : idx === 1 ? 2 : 0;
    if (/\d+%|\d+\s*(crore|lakh|billion|million|bps|basis points|trillion)/i.test(sentence)) {
      score += 5;
    }
    if (/\b(rbi|sebi|nabard|imf|world bank|sbi|upi|mpc|repo|gdp|inflation|budget|ministry|appointed)\b/i.test(sentence)) {
      score += 4;
    }
    return { sentence, idx, score };
  });

  const picked = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .sort((a, b) => a.idx - b.idx)
    .map((item) => item.sentence);

  const bulletSummary =
    picked.length > 0 ? picked.join(' ') : cleaned.slice(0, 360) + (cleaned.length > 360 ? '…' : '');

  const category = categoryHint ?? inferCategory(`${titleHint ?? ''} ${bulletSummary}`);
  const title =
    titleHint?.trim() ||
    (picked[0] ?? cleaned).slice(0, 95).replace(/[.,;:\s]+$/, '');

  const examHookMap: Record<NewsCategory, string> = {
    banking: 'RBI Grade B / SBI PO Banking Awareness — note exact rates, regulator, and effective dates.',
    financial: 'RBI Grade B ESI & Finance — remember headline percentages, outlay figures, and agencies.',
    appointments: 'Static + Current GA — memorize exact appointee name, role, institution, and predecessor.',
    international: 'Global Affairs GA — focus on host country, summit theme, and India bilateral impact.',
    national: 'National Affairs GA — track launching ministry, target beneficiaries, and key metrics.',
  };

  return {
    title,
    category,
    bulletSummary,
    examHook: examHookMap[category],
    mode: 'extractive',
  };
}

export async function analyzeNewsToBullet(input: {
  text?: string;
  url?: string;
  title?: string;
  category?: NewsCategory;
}): Promise<AnalyzedBullet> {
  let sourceText = input.text?.trim() ?? '';
  let titleHint = input.title?.trim();

  if (!sourceText && input.url) {
    const fetched = await fetchArticleTextFromUrl(input.url);
    sourceText = fetched.text;
    if (!titleHint && fetched.pageTitle) {
      titleHint = fetched.pageTitle;
    }
  }

  if (sourceText.length < 30) {
    throw new Error('Please paste at least 1–2 sentences of news text or a readable article URL.');
  }

  const ai = await generateWithAI({
    systemPrompt: `You are an expert RBI Grade B and SBI/IBPS PO Current Affairs mentor.
Summarize the news article into a crisp, fact-dense 2 to 3 sentence revision bullet keeping all exact figures, percentages, dates, names, and institutions.
Also classify it strictly into one of: "banking", "financial", "national", "international", "appointments".
Return ONLY valid JSON with keys: "title", "category", "bulletSummary", "examHook".`,
    userPrompt: `${titleHint ? `Headline: ${titleHint}\n` : ''}Article:\n${sourceText.slice(0, 6000)}`,
    temperature: 0.2,
    maxTokens: 512,
    jsonMode: true,
  });

  if (ai) {
    const parsed = extractJsonObject<{
      title?: string;
      category?: string;
      bulletSummary?: string;
      examHook?: string;
    }>(ai.text);

    if (parsed?.bulletSummary) {
      const cat = parsed.category as NewsCategory | undefined;
      return {
        title: parsed.title?.trim() || titleHint || 'Current Affairs Note',
        category:
          cat && VALID_CATEGORIES.has(cat)
            ? cat
            : input.category ?? inferCategory(parsed.bulletSummary),
        bulletSummary: parsed.bulletSummary.trim(),
        examHook:
          parsed.examHook?.trim() ||
          'High-yield RBI / Banking Current Affairs — revise exact figures and institutions.',
        mode: ai.provider,
      };
    }
  }

  return extractiveBullet(sourceText, titleHint, input.category);
}