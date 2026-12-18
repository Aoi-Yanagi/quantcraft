import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, Lock, Newspaper, RefreshCw, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router';
import { FloatingPanel } from '../surfaces/FloatingPanel';
import {
  fetchNewsFeed,
  type AiProviderMode,
  type NewsCategory,
  type NewsItem,
} from '../../lib/apiClient';
import { useAuthStore } from '../../store/authStore';

const CATEGORIES: Array<{ id: NewsCategory | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'banking', label: 'Banking' },
  { id: 'financial', label: 'Financial' },
  { id: 'national', label: 'National' },
  { id: 'international', label: 'World' },
  { id: 'appointments', label: 'Appts' },
];

const CATEGORY_COLORS: Record<NewsCategory, string> = {
  banking: '#4B5EE8',
  financial: '#0F9D7A',
  national: '#D97706',
  international: '#7C6BF0',
  appointments: '#DB2777',
};

const PROVIDER_LABELS: Record<AiProviderMode | 'rules', string> = {
  gemini: 'AI: Gemini',
  groq: 'AI: Groq',
  openrouter: 'AI: OpenRouter',
  rules: 'Rules',
};

const LOCKED_PREVIEW_CARDS = [
  { cat: 'BANKING', title: 'RBI Monetary Policy Committee reviews liquidity & repo stance' },
  { cat: 'FINANCIAL', title: 'India CPI inflation and GDP growth forecast updated for FY' },
  { cat: 'NATIONAL', title: 'Union Cabinet approves new digital infrastructure & rail corridor' },
  { cat: 'APPOINTMENTS', title: 'New Chairperson appointed to key public sector financial regulator' },
];

function formatTimeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(diffMs) || diffMs < 60_000) return 'just now';
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function NewsStackRail() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const setAuthModalOpen = useAuthStore((s) => s.setAuthModalOpen);

  const [category, setCategory] = useState<NewsCategory | 'all'>('all');
  const [items, setItems] = useState<NewsItem[]>([]);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [categorizedBy, setCategorizedBy] = useState<AiProviderMode | 'rules'>('rules');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadFeed = useCallback(
    async (forceRefresh = false) => {
      if (!user) {
        setItems([]);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const res = await fetchNewsFeed(category, forceRefresh);
        const strictItems =
          category === 'all' ? res.items : res.items.filter((item) => item.category === category);
        setItems(strictItems);
        setUpdatedAt(res.updatedAt);
        if (res.categorizedBy) setCategorizedBy(res.categorizedBy);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to reach news server');
      } finally {
        setLoading(false);
      }
    },
    [category, user]
  );

  useEffect(() => {
    if (!user) {
      setItems([]);
      return;
    }
    void loadFeed(false);
    const timer = window.setInterval(() => {
      void loadFeed(false);
    }, 15 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [loadFeed, user]);

  const handleAnalyze = (item: NewsItem) => {
    navigate('/news', { state: { prefillItem: item } });
  };

  const visibleItems =
    category === 'all' ? items : items.filter((item) => item.category === category);

  return (
    <aside
      aria-label="Live Current Affairs News Stack"
      className="hidden xl:flex flex-col w-80 shrink-0 sticky top-6 h-[calc(100vh-3rem)]"
    >
      <FloatingPanel className="relative flex flex-col h-full p-4 gap-3 overflow-hidden">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center text-white shrink-0"
              style={{ background: 'linear-gradient(135deg, #4B5EE8, #7C6BF0)' }}
            >
              <Newspaper className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold tracking-tight">Live News Stack</span>
                {user && (
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full glass-micro text-[var(--ink-secondary)]">
                    {PROVIDER_LABELS[categorizedBy]}
                  </span>
                )}
              </div>
              <div className="text-[10px] text-[var(--ink-secondary)] truncate">
                {user && updatedAt
                  ? `Updated ${formatTimeAgo(updatedAt)}`
                  : 'Sign in required for live feed'}
              </div>
            </div>
          </div>

          {user && (
            <button
              type="button"
              onClick={() => void loadFeed(true)}
              disabled={loading}
              aria-label="Refresh News Feed"
              className="p-2 rounded-xl glass-micro hover:opacity-90 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          )}
        </div>

        {!user ? (
          <div className="relative flex-1 overflow-hidden">
            <div
              aria-hidden="true"
              className="space-y-2.5 blur-[5px] select-none pointer-events-none opacity-60"
            >
              <div className="flex flex-wrap gap-1.5 pb-1">
                {CATEGORIES.map((cat) => (
                  <span
                    key={cat.id}
                    className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[var(--glass-well)] text-[var(--ink-secondary)]"
                  >
                    {cat.label}
                  </span>
                ))}
              </div>
              {LOCKED_PREVIEW_CARDS.map((card, idx) => (
                <div
                  key={idx}
                  className="glass-micro rounded-2xl p-3 space-y-2 border border-[var(--glass-border)]"
                >
                  <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--accent-primary)] text-white">
                    {card.cat}
                  </span>
                  <div className="text-xs font-semibold leading-snug">{card.title}</div>
                </div>
              ))}
            </div>

            <div className="absolute inset-0 flex items-center justify-center p-4">
              <div className="glass-foreground rounded-2xl p-4 text-center space-y-2.5 border border-[var(--glass-border)] shadow-lg max-w-[240px]">
                <div
                  className="w-9 h-9 rounded-full mx-auto flex items-center justify-center text-white"
                  style={{ background: 'linear-gradient(135deg, #4B5EE8, #7C6BF0)' }}
                >
                  <Lock className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold">Signed-In Access Only</div>
                <p className="text-[11px] text-[var(--ink-secondary)] leading-relaxed">
                  Sign in as Administrator to view the live AI-categorized News Stack and Analyzer.
                </p>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="w-full py-2 px-3 rounded-full text-xs font-semibold text-white shadow-sm"
                  style={{ background: 'linear-gradient(135deg, #4B5EE8, #7C6BF0)' }}
                >
                  Sign In to Unlock
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className="px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors"
                    style={
                      active
                        ? { backgroundColor: 'var(--accent-primary)', color: '#FFFFFF' }
                        : { backgroundColor: 'var(--glass-well)', color: 'var(--ink-secondary)' }
                    }
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="flex-1 overflow-y-auto pr-1 space-y-2.5">
              {error && (
                <div className="glass-micro rounded-2xl p-3 text-xs text-[var(--ink-secondary)] space-y-2">
                  <div>{error}</div>
                  <button
                    type="button"
                    onClick={() => void loadFeed(true)}
                    className="text-[11px] font-semibold underline"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    Try again
                  </button>
                </div>
              )}

              {!error && loading && visibleItems.length === 0 && (
                <div className="space-y-2.5">
                  {[0, 1, 2, 3].map((idx) => (
                    <div key={idx} className="glass-micro rounded-2xl p-3 animate-pulse space-y-2">
                      <div className="h-2.5 w-20 rounded bg-[var(--glass-well)]" />
                      <div className="h-3 w-full rounded bg-[var(--glass-well)]" />
                      <div className="h-3 w-4/5 rounded bg-[var(--glass-well)]" />
                    </div>
                  ))}
                </div>
              )}

              {!error && !loading && visibleItems.length === 0 && (
                <div className="glass-micro rounded-2xl p-4 text-xs text-[var(--ink-secondary)] text-center">
                  No headlines in this category right now.
                </div>
              )}

              {visibleItems.map((item) => (
                <article
                  key={item.id}
                  className="glass-micro rounded-2xl p-3 space-y-2 border border-[var(--glass-border)]"
                >
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span
                      className="px-2 py-0.5 rounded-full font-semibold uppercase tracking-wide text-white"
                      style={{ backgroundColor: CATEGORY_COLORS[item.category] }}
                    >
                      {item.category}
                    </span>
                    <span className="text-[var(--ink-secondary)] truncate">
                      {item.source} · {formatTimeAgo(item.publishedAt)}
                    </span>
                  </div>

                  <h3 className="text-xs font-semibold leading-snug line-clamp-3">{item.title}</h3>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => handleAnalyze(item)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold hover:underline"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Analyze →</span>
                    </button>

                    {item.link && (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-[var(--ink-secondary)] hover:underline"
                      >
                        <span>Read</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>

            <button
              type="button"
              onClick={() => navigate('/news')}
              className="w-full py-2 px-3 rounded-2xl text-xs font-semibold text-white flex items-center justify-center gap-1.5 shadow-sm hover:opacity-95"
              style={{ background: 'linear-gradient(135deg, #4B5EE8, #7C6BF0)' }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Open Bullet Analyzer & Notes</span>
            </button>
          </>
        )}
      </FloatingPanel>
    </aside>
  );
}