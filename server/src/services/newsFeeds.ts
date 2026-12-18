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

interface FeedSource {
  category: NewsCategory;
  source: string;
  url: string;
}

const FEED_SOURCES: FeedSource[] = [
  {
    category: 'financial',
    source: 'LiveMint Economy',
    url: 'https://www.livemint.com/rss/economy',
  },
  {
    category: 'banking',
    source: 'Economic Times Banking',
    url: 'https://economictimes.indiatimes.com/industry/banking/finance/rssfeeds/13358259.cms',
  },
  {
    category: 'national',
    source: 'The Hindu National',
    url: 'https://www.thehindu.com/news/national/feeder/default.rss',
  },
  {
    category: 'international',
    source: 'The Hindu World',
    url: 'https://www.thehindu.com/news/international/feeder/default.rss',
  },
  {
    category: 'appointments',
    source: 'RBI & Banking Digest',
    url: 'https://news.google.com/rss/search?q=RBI+OR+SEBI+appointment+OR+report+India&hl=en-IN&gl=IN&ceid=IN:en',
  },
];

const CACHE_TTL_MS = 15 * 60 * 1000;
let cachedItems: NewsItem[] = [];
let lastFetchedAt = 0;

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
    const title = extractTag(block, 'title');
    const link = extractTag(block, 'link');
    const description = extractTag(block, 'description');
    const pubDateRaw = extractTag(block, 'pubDate');
    if (!title || !link) continue;

    const parsedDate = pubDateRaw ? new Date(pubDateRaw) : new Date();
    const publishedAt = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString()
      : parsedDate.toISOString();

    items.push({
      id: `${feed.category}-${Buffer.from(link).toString('base64url').slice(0, 16)}`,
      title,
      summary: description.slice(0, 240),
      link,
      source: feed.source,
      category: feed.category,
      publishedAt,
    });
  }

  return items;
}

async function fetchSingleFeed(feed: FeedSource): Promise<NewsItem[]> {
  try {
    const res = await fetch(feed.url, {
      headers: { 'User-Agent': 'QuantCraft-CA-Feed/1.0' },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return [];
    const xml = await res.text();
    return parseRssXml(xml, feed);
  } catch {
    return [];
  }
}

export async function getCategorizedNews(
  category: NewsCategory | 'all' = 'all',
  forceRefresh = false
): Promise<{ items: NewsItem[]; updatedAt: string }> {
  const isStale = Date.now() - lastFetchedAt > CACHE_TTL_MS || cachedItems.length === 0;

  if (forceRefresh || isStale) {
    const batches = await Promise.all(FEED_SOURCES.map((f) => fetchSingleFeed(f)));
    const merged = batches
      .flat()
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

    if (merged.length > 0) {
      cachedItems = merged;
      lastFetchedAt = Date.now();
    }
  }

  const filtered =
    category === 'all' ? cachedItems : cachedItems.filter((item) => item.category === category);

  return {
    items: filtered.slice(0, 30),
    updatedAt: new Date(lastFetchedAt || Date.now()).toISOString(),
  };
}