import { extractJsonObject, generateWithAI, type AiProviderName } from './aiProvider.js';

export type NewsCategory =
  | 'financial'
  | 'national'
  | 'international'
  | 'banking'
  | 'appointments';

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  link: string;
  source: string;
  category: NewsCategory;
  publishedAt: string;
}

export interface NewsFeedResponse {
  items: NewsItem[];
  updatedAt: string;
  categorizedBy: AiProviderName | 'rules';
  sourceMode: 'gnews' | 'newsdata' | 'rss';
}

interface FeedSource {
  category: NewsCategory;
  source: string;
  url: string;
}

const VALID_CATEGORIES = new Set<NewsCategory>([
  'banking',
  'financial',
  'national',
  'international',
  'appointments',
]);

// Google News India RSS works reliably from Vercel cloud IPs without 403 blocks
const RSS_SOURCES: FeedSource[] = [
  {
    category: 'banking',
    source: 'Banking & RBI Feed',
    url: 'https://news.google.com/rss/search?q=(RBI+OR+SEBI+OR+NABARD+OR+UPI+OR+NPCI+OR+SBI+OR+%22monetary+policy%22+OR+%22repo+rate%22)+India&hl=en-IN&gl=IN&ceid=IN:en',
  },
  {
    category: 'financial',
    source: 'Economy & Markets Feed',
    url: 'https://news.google.com/rss/search?q=(India+GDP+OR+inflation+OR+CPI+OR+budget+OR+GST+OR+forex+OR+Sensex+OR+Nifty)+economy&hl=en-IN&gl=IN&ceid=IN:en',
  },
  {
    category: 'national',
    source: 'India National Feed',
    url: 'https://news.google.com/rss/search?q=(India+Parliament+OR+%22Supreme+Court%22+OR+%22Union+Cabinet%22+OR+ISRO+OR+Ministry+OR+Yojana)+India&hl=en-IN&gl=IN&ceid=IN:en',
  },
  {
    category: 'international',
    source: 'Global Affairs Feed',
    url: 'https://news.google.com/rss/headlines/section/topic/WORLD?hl=en-IN&gl=IN&ceid=IN:en',
  },
  {
    category: 'appointments',
    source: 'Appointments Digest',
    url: 'https://news.google.com/rss/search?q=(%22appointed+as%22+OR+%22takes+charge+as%22+OR+%22named+new%22+OR+%22elected+as%22)+(India+OR+RBI+OR+SEBI+OR+bank+OR+chairman+OR+governor+OR+CEO)&hl=en-IN&gl=IN&ceid=IN:en',
  },
];

const CACHE_TTL_MS = 15 * 60 * 1000;
let cachedItems: NewsItem[] = [];
let cachedCategorizedBy: AiProviderName | 'rules' = 'rules';
let cachedSourceMode: 'gnews' | 'newsdata' | 'rss' = 'rss';
let lastFetchedAt = 0;

const APPOINTMENTS_RE =
  /\b(appointed|appointment|takes charge|took charge|named new|elected as|sworn in|re-appointed|new chairman|new chairperson|new governor|new ceo|new md|md\s*&\s*ceo|managing director|executive director|steps down|resigns as)\b/i;

const BANKING_RE =
  /\b(rbi|reserve bank|mpc|monetary policy|repo rate|reverse repo|crr|slr|upi|npci|sbi|hdfc|icici|axis bank|kotak|pnb|bank of baroda|canara bank|nabard|sidbi|sebi|irdai|pfrda|npa|basel|scheduled bank|nbfc|microfinance|digital rupee|cbdc|banking)\b/i;

const FINANCIAL_RE =
  /\b(gdp|cpi|wpi|inflation|fiscal deficit|union budget|gst|tax collection|forex|foreign exchange|rupee|bond yield|sensex|nifty|ipo|fpi|fdi|imf|world bank|moody|fitch|s&p|trade deficit|exports|imports|crude oil|tariff|economy|economic|macroeconomic|crore|billion)\b/i;

const INTERNATIONAL_RE =
  /\b(united nations|unsc|g20|g7|brics|nato|who|wto|eu|european union|usa|u\.s\.|united states|washington|china|beijing|russia|moscow|ukraine|israel|gaza|iran|pakistan|bangladesh|sri lanka|nepal|japan|tokyo|uk|britain|london|france|germany|canada|australia|trump|putin|xi jinping|bilateral|treaty|global summit)\b/i;

const NATIONAL_RE =
  /\b(parliament|lok sabha|rajya sabha|supreme court|high court|union cabinet|ministry of|prime minister|modi|isro|drdo|indian railways|election commission|yojana|scheme|state government|chief minister|delhi|mumbai|uttar pradesh|maharashtra|karnataka|tamil nadu|gujarat|bengaluru|kolkata|chennai)\b/i;

function classifyWithRules(title: string, summary: string, fallback: NewsCategory): NewsCategory {
  const text = `${title} ${summary}`;
  if (APPOINTMENTS_RE.test(title)) return 'appointments';
  if (BANKING_RE.test(title)) return 'banking';
  if (fallback === 'international') return 'international';
  if (INTERNATIONAL_RE.test(title) && !NATIONAL_RE.test(title)) return 'international';
  if (BANKING_RE.test(text)) return 'banking';
  if (FINANCIAL_RE.test(title)) return 'financial';
  if (NATIONAL_RE.test(title)) return 'national';
  if (fallback === 'appointments') return FINANCIAL_RE.test(text) ? 'financial' : 'national';
  return fallback;
}

function decodeEntities(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, code: string) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block: string, tag: string): string {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i'));
  return match ? decodeEntities(match[1]) : '';
}

function parseRssXml(xml: string, feed: FeedSource): NewsItem[] {
  const blocks = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];
  const items: NewsItem[] = [];

  for (const block of blocks.slice(0, 8)) {
    const rawTitle = extractTag(block, 'title');
    const link = extractTag(block, 'link');
    const description = extractTag(block, 'description');
    const pubDateRaw = extractTag(block, 'pubDate');
    const sourceTag = extractTag(block, 'source');
    if (!rawTitle || !link) continue;

    // Strip trailing " - Publisher Name" that Google News appends to titles
    const cleanTitle = sourceTag && rawTitle.endsWith(` - ${sourceTag}`)
      ? rawTitle.slice(0, -(sourceTag.length + 3)).trim()
      : rawTitle;

    const parsedDate = pubDateRaw ? new Date(pubDateRaw) : new Date();
    const publishedAt = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString()
      : parsedDate.toISOString();

    const summary = description.slice(0, 240);
    const category = classifyWithRules(cleanTitle, summary, feed.category);

    items.push({
      id: `${Buffer.from(link).toString('base64url').slice(0, 18)}`,
      title: cleanTitle,
      summary,
      link,
      source: sourceTag || feed.source,
      category,
      publishedAt,
    });
  }

  return items;
}

async function fetchFromGNews(): Promise<NewsItem[] | null> {
  const apiKey = process.env.GNEWS_API_KEY?.trim();
  if (!apiKey) return null;

  const queries: Array<{ category: NewsCategory; url: string }> = [
    {
      category: 'banking',
      url: `https://gnews.io/api/v4/search?q=RBI+OR+SEBI+OR+banking+India&lang=en&country=in&max=8&apikey=${encodeURIComponent(apiKey)}`,
    },
    {
      category: 'financial',
      url: `https://gnews.io/api/v4/top-headlines?category=business&lang=en&country=in&max=8&apikey=${encodeURIComponent(apiKey)}`,
    },
    {
      category: 'national',
      url: `https://gnews.io/api/v4/top-headlines?category=nation&lang=en&country=in&max=8&apikey=${encodeURIComponent(apiKey)}`,
    },
    {
      category: 'international',
      url: `https://gnews.io/api/v4/top-headlines?category=world&lang=en&max=8&apikey=${encodeURIComponent(apiKey)}`,
    },
    {
      category: 'appointments',
      url: `https://gnews.io/api/v4/search?q=appointed+OR+chairman+OR+governor+India&lang=en&country=in&max=6&apikey=${encodeURIComponent(apiKey)}`,
    },
  ];

  const batches = await Promise.all(
    queries.map(async (q) => {
      try {
        const res = await fetch(q.url, { signal: AbortSignal.timeout(6000) });
        if (!res.ok) return [];
        const data = (await res.json()) as {
          articles?: Array<{
            title?: string;
            description?: string;
            url?: string;
            publishedAt?: string;
            source?: { name?: string };
          }>;
        };
        return (data.articles ?? [])
          .filter((a) => Boolean(a.title && a.url))
          .map((a) => ({
            id: Buffer.from(a.url ?? '').toString('base64url').slice(0, 18),
            title: (a.title ?? '').trim(),
            summary: (a.description ?? '').trim().slice(0, 240),
            link: a.url ?? '',
            source: a.source?.name ?? 'GNews',
            category: classifyWithRules(a.title ?? '', a.description ?? '', q.category),
            publishedAt: a.publishedAt ?? new Date().toISOString(),
          }));
      } catch {
        return [];
      }
    })
  );

  const flat = batches.flat();
  return flat.length > 0 ? flat : null;
}

async function fetchFromNewsData(): Promise<NewsItem[] | null> {
  const apiKey = process.env.NEWSDATA_API_KEY?.trim();
  if (!apiKey) return null;

  const queries: Array<{ category: NewsCategory; url: string }> = [
    {
      category: 'financial',
      url: `https://newsdata.io/api/1/latest?apikey=${encodeURIComponent(apiKey)}&country=in&language=en&category=business`,
    },
    {
      category: 'national',
      url: `https://newsdata.io/api/1/latest?apikey=${encodeURIComponent(apiKey)}&country=in&language=en&category=politics,domestic`,
    },
    {
      category: 'international',
      url: `https://newsdata.io/api/1/latest?apikey=${encodeURIComponent(apiKey)}&language=en&category=world`,
    },
  ];

  const batches = await Promise.all(
    queries.map(async (q) => {
      try {
        const res = await fetch(q.url, { signal: AbortSignal.timeout(6000) });
        if (!res.ok) return [];
        const data = (await res.json()) as {
          results?: Array<{
            title?: string;
            description?: string;
            link?: string;
            pubDate?: string;
            source_name?: string;
            source_id?: string;
          }>;
        };
        return (data.results ?? [])
          .filter((a) => Boolean(a.title && a.link))
          .map((a) => ({
            id: Buffer.from(a.link ?? '').toString('base64url').slice(0, 18),
            title: (a.title ?? '').trim(),
            summary: (a.description ?? '').trim().slice(0, 240),
            link: a.link ?? '',
            source: a.source_name || a.source_id || 'NewsData',
            category: classifyWithRules(a.title ?? '', a.description ?? '', q.category),
            publishedAt: a.pubDate ? new Date(a.pubDate).toISOString() : new Date().toISOString(),
          }));
      } catch {
        return [];
      }
    })
  );

  const flat = batches.flat();
  return flat.length > 0 ? flat : null;
}

async function fetchFromRss(): Promise<NewsItem[]> {
  const batches = await Promise.all(
    RSS_SOURCES.map(async (feed) => {
      try {
        const res = await fetch(feed.url, {
          headers: { 'User-Agent': 'QuantCraft-CA-Feed/2.0' },
          signal: AbortSignal.timeout(6000),
        });
        if (!res.ok) return [];
        const xml = await res.text();
        return parseRssXml(xml, feed);
      } catch {
        return [];
      }
    })
  );
  return batches.flat();
}

async function classifyBatchWithAI(
  items: NewsItem[]
): Promise<{ items: NewsItem[]; provider: AiProviderName | 'rules' }> {
  if (items.length === 0) return { items, provider: 'rules' };

  const compactList = items.map((item, index) => ({
    i: index,
    t: item.title.slice(0, 140),
  }));

  const ai = await generateWithAI({
    systemPrompt: `You are a strict Current Affairs classifier for Indian RBI Grade B and SBI/IBPS PO exams.
Classify each headline into EXACTLY ONE of these 5 categories:
- "banking": RBI, SEBI, NABARD, IRDAI, NPCI, UPI, repo rate, monetary policy, Indian banks, NBFCs, fintech regulation
- "financial": Macro economy, GDP, inflation, CPI/WPI, Union Budget, GST, Sensex/Nifty, rupee, forex, trade, corporate earnings, IMF/World Bank
- "appointments": Someone appointed, named, elected, taking charge, sworn in, or stepping down as Chairman, Governor, CEO, MD, Director, Chief, or Minister
- "international": Foreign countries, global conflicts, US/China/Europe/UN/G20/BRICS/bilateral foreign summits, world news outside domestic India
- "national": Domestic Indian governance, Parliament, Supreme Court, ministries, central/state schemes, ISRO, defence, railways, Indian domestic news

Return ONLY valid JSON of the form: {"categories": ["banking", "national", ...]} with the exact same length and order as the input array.`,
    userPrompt: JSON.stringify(compactList),
    temperature: 0,
    maxTokens: 512,
    jsonMode: true,
  });

  if (!ai) return { items, provider: 'rules' };

  const parsed = extractJsonObject<{ categories?: string[] }>(ai.text);
  if (!parsed || !Array.isArray(parsed.categories) || parsed.categories.length !== items.length) {
    return { items, provider: 'rules' };
  }

  const reclassified = items.map((item, idx) => {
    const candidate = parsed.categories?.[idx] as NewsCategory | undefined;
    return candidate && VALID_CATEGORIES.has(candidate)
      ? { ...item, category: candidate }
      : item;
  });

  return { items: reclassified, provider: ai.provider };
}

export async function getCategorizedNews(
  category: NewsCategory | 'all' = 'all',
  forceRefresh = false
): Promise<NewsFeedResponse> {
  const isStale = Date.now() - lastFetchedAt > CACHE_TTL_MS || cachedItems.length === 0;

  if (forceRefresh || isStale) {
    let rawItems: NewsItem[] = [];
    let sourceMode: 'gnews' | 'newsdata' | 'rss' = 'rss';

    const gnewsItems = await fetchFromGNews();
    if (gnewsItems) {
      rawItems = gnewsItems;
      sourceMode = 'gnews';
    } else {
      const newsDataItems = await fetchFromNewsData();
      if (newsDataItems) {
        rawItems = newsDataItems;
        sourceMode = 'newsdata';
      } else {
        rawItems = await fetchFromRss();
        sourceMode = 'rss';
      }
    }

    // Deduplicate across feeds and keep newest 35 for AI classification
    const seenTitles = new Set<string>();
    const deduped: NewsItem[] = [];
    for (const item of rawItems.sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    )) {
      const key = item.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 52);
      if (!key || seenTitles.has(key)) continue;
      seenTitles.add(key);
      deduped.push(item);
      if (deduped.length >= 35) break;
    }

    if (deduped.length > 0) {
      const classified = await classifyBatchWithAI(deduped);
      cachedItems = classified.items;
      cachedCategorizedBy = classified.provider;
      cachedSourceMode = sourceMode;
      lastFetchedAt = Date.now();
    }
  }

  const filtered =
    category === 'all' ? cachedItems : cachedItems.filter((item) => item.category === category);

  return {
    items: filtered.slice(0, 30),
    updatedAt: new Date(lastFetchedAt || Date.now()).toISOString(),
    categorizedBy: cachedCategorizedBy,
    sourceMode: cachedSourceMode,
  };
}