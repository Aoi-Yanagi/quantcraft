import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  BookmarkPlus,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Link2,
  Lock,
  Newspaper,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router';
import { GlassSurface } from '../../components/surfaces/GlassSurface';
import {
  analyzeNewsArticle,
  deleteCurrentAffairsNote,
  fetchNewsFeed,
  fetchSavedNewsNotes,
  saveCurrentAffairsNote,
  type AnalyzedBullet,
  type NewsCategory,
  type NewsItem,
  type SavedCurrentAffairsNote,
} from '../../lib/apiClient';
import { useAuthStore } from '../../store/authStore';

const CATEGORIES: Array<{ id: NewsCategory; label: string }> = [
  { id: 'banking', label: 'Banking & RBI' },
  { id: 'financial', label: 'Financial' },
  { id: 'national', label: 'National' },
  { id: 'international', label: 'International' },
  { id: 'appointments', label: 'Appointments' },
];

const MODE_LABELS: Record<AnalyzedBullet['mode'], string> = {
  gemini: 'Gemini AI',
  groq: 'Groq AI (Llama 3.3)',
  openrouter: 'OpenRouter AI',
  extractive: 'Extractive Scorer',
};

interface LocationState {
  prefillItem?: NewsItem;
}

export function CurrentAffairsWorkspace() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const setAuthModalOpen = useAuthStore((s) => s.setAuthModalOpen);

  // Analyzer form state
  const [inputMode, setInputMode] = useState<'text' | 'url'>('text');
  const [articleText, setArticleText] = useState('');
  const [articleUrl, setArticleUrl] = useState('');
  const [articleTitle, setArticleTitle] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory>('banking');
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  // Editable analyzed result
  const [result, setResult] = useState<AnalyzedBullet | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Saved notes state
  const [notesFilter, setNotesFilter] = useState<NewsCategory | 'all'>('all');
  const [notes, setNotes] = useState<SavedCurrentAffairsNote[]>([]);
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Mobile/tablet live headlines list (visible below xl)
  const [feedFilter, setFeedFilter] = useState<NewsCategory | 'all'>('all');
  const [mobileFeed, setMobileFeed] = useState<NewsItem[]>([]);
  const [loadingFeed, setLoadingFeed] = useState(false);

  const loadNotes = useCallback(async () => {
    if (!user) {
      setNotes([]);
      return;
    }
    setLoadingNotes(true);
    try {
      const data = await fetchSavedNewsNotes(notesFilter);
      setNotes(data);
    } catch {
      setNotes([]);
    } finally {
      setLoadingNotes(false);
    }
  }, [user, notesFilter]);

  useEffect(() => {
    void loadNotes();
  }, [loadNotes]);

  const loadMobileFeed = useCallback(
    async (forceRefresh = false) => {
      if (!user) {
        setMobileFeed([]);
        return;
      }
      setLoadingFeed(true);
      try {
        const res = await fetchNewsFeed(feedFilter, forceRefresh);
        const strictItems =
          feedFilter === 'all'
            ? res.items
            : res.items.filter((item) => item.category === feedFilter);
        setMobileFeed(strictItems.slice(0, 16));
      } catch {
        setMobileFeed([]);
      } finally {
        setLoadingFeed(false);
      }
    },
    [feedFilter, user]
  );

  useEffect(() => {
    void loadMobileFeed(false);
  }, [loadMobileFeed]);

  const runAnalysis = useCallback(
    async (payload: {
      text?: string;
      url?: string;
      title?: string;
      category?: NewsCategory;
    }) => {
      if (!user) {
        setAuthModalOpen(true);
        return;
      }
      setAnalyzing(true);
      setAnalyzeError(null);
      setSaveSuccess(false);
      try {
        const analyzed = await analyzeNewsArticle(payload);
        setResult(analyzed);
      } catch (err) {
        setAnalyzeError(err instanceof Error ? err.message : 'Analysis failed');
      } finally {
        setAnalyzing(false);
      }
    },
    [user, setAuthModalOpen]
  );

  useEffect(() => {
    if (!user) return;
    const state = location.state as LocationState | null;
    const item = state?.prefillItem;
    if (!item) return;

    setArticleTitle(item.title);
    setArticleUrl(item.link);
    setSelectedCategory(item.category);

    const summaryClean =
      item.summary && !item.summary.toLowerCase().startsWith(item.title.toLowerCase().slice(0, 30))
        ? item.summary
        : '';
    const combinedText = [item.title, summaryClean].filter(Boolean).join('. ');

    setInputMode('text');
    setArticleText(combinedText);
    void runAnalysis({
      text: combinedText,
      title: item.title,
      category: item.category,
    });
  }, [location.state, runAnalysis, user]);

  const handleClearAnalyzer = () => {
    setArticleText('');
    setArticleUrl('');
    setArticleTitle('');
    setSelectedCategory('banking');
    setResult(null);
    setAnalyzeError(null);
    setSaveSuccess(false);
    if (location.state) {
      navigate('/news', { replace: true, state: null });
    }
  };

  const handleAnalyzeSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    if (inputMode === 'text') {
      if (!articleText.trim()) {
        setAnalyzeError('Paste a news excerpt or article paragraph first.');
        return;
      }
      void runAnalysis({
        text: articleText.trim(),
        title: articleTitle.trim() || undefined,
        category: selectedCategory,
      });
    } else {
      if (!articleUrl.trim()) {
        setAnalyzeError('Enter an article URL first.');
        return;
      }
      void runAnalysis({
        url: articleUrl.trim(),
        title: articleTitle.trim() || undefined,
        category: selectedCategory,
      });
    }
  };

  const handleSaveNote = async () => {
    if (!result) return;
    if (!user) {
      setAuthModalOpen(true);
      return;
    }

    setSaving(true);
    setAnalyzeError(null);
    try {
      const saved = await saveCurrentAffairsNote({
        title: result.title,
        category: result.category,
        bulletSummary: result.bulletSummary,
        examHook: result.examHook,
        sourceUrl: articleUrl.trim() || undefined,
      });
      setNotes((prev) => [saved, ...prev]);
      setSaveSuccess(true);
    } catch (err) {
      setAnalyzeError(err instanceof Error ? err.message : 'Unable to save note');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteNote = async (id: string) => {
    try {
      await deleteCurrentAffairsNote(id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
    } catch {
      // Ignore transient delete errors
    }
  };

  const handleCopyNote = async (note: SavedCurrentAffairsNote) => {
    const content = `${note.title}\n• ${note.bulletSummary}${note.examHook ? `\nExam Hook: ${note.examHook}` : ''}`;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(note.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handlePrefillFromMobileFeed = (item: NewsItem) => {
    setArticleTitle(item.title);
    setArticleUrl(item.link);
    setSelectedCategory(item.category);
    const summaryClean =
      item.summary && !item.summary.toLowerCase().startsWith(item.title.toLowerCase().slice(0, 30))
        ? item.summary
        : '';
    const combinedText = [item.title, summaryClean].filter(Boolean).join('. ');
    setInputMode('text');
    setArticleText(combinedText);
    void runAnalysis({
      text: combinedText,
      title: item.title,
      category: item.category,
    });
  };

  const visibleMobileFeed =
    feedFilter === 'all'
      ? mobileFeed
      : mobileFeed.filter((item) => item.category === feedFilter);

  const hasFormContent = Boolean(articleText || articleUrl || articleTitle || result || analyzeError);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="serif-editorial text-4xl font-normal">Current Affairs & Bullet Analyzer</h1>
        <p className="text-sm text-[var(--ink-secondary)]">
          Condense RBI, banking, and economy articles into 2–3 sentence revision bullets and save them to your profile.
        </p>
      </div>

      {/* Bullet Analyzer Card (blurred & locked when signed out) */}
      <GlassSurface level="base" className="relative p-5 sm:p-6 overflow-hidden">
        <div
          className={`space-y-4 ${!user ? 'blur-[5px] select-none pointer-events-none opacity-60' : ''}`}
          aria-hidden={!user}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
              <h2 className="text-sm font-bold">2–3 Sentence Bullet Analyzer</h2>
            </div>

            <div className="flex items-center gap-1.5 glass-micro p-1 rounded-full">
              <button
                type="button"
                onClick={() => setInputMode('text')}
                className="px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5"
                style={
                  inputMode === 'text'
                    ? { backgroundColor: 'var(--accent-primary)', color: '#FFFFFF' }
                    : { color: 'var(--ink-secondary)' }
                }
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Paste Text</span>
              </button>
              <button
                type="button"
                onClick={() => setInputMode('url')}
                className="px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5"
                style={
                  inputMode === 'url'
                    ? { backgroundColor: 'var(--accent-primary)', color: '#FFFFFF' }
                    : { color: 'var(--ink-secondary)' }
                }
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>Article URL</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleAnalyzeSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={articleTitle}
                onChange={(e) => setArticleTitle(e.target.value)}
                placeholder="Headline (optional — auto-detected)"
                className="sm:col-span-2 px-3.5 py-2.5 rounded-2xl text-xs glass-micro border border-[var(--glass-border)] outline-none"
              />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as NewsCategory)}
                aria-label="News Category"
                className="px-3.5 py-2.5 rounded-2xl text-xs glass-micro border border-[var(--glass-border)] outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            {inputMode === 'text' ? (
              <textarea
                rows={4}
                value={articleText}
                onChange={(e) => setArticleText(e.target.value)}
                placeholder="Paste a news article, RBI press release, or PIB summary here..."
                className="w-full px-3.5 py-2.5 rounded-2xl text-xs glass-micro border border-[var(--glass-border)] outline-none resize-y"
              />
            ) : (
              <input
                type="url"
                value={articleUrl}
                onChange={(e) => setArticleUrl(e.target.value)}
                placeholder="https://www.livemint.com/..."
                className="w-full px-3.5 py-2.5 rounded-2xl text-xs glass-micro border border-[var(--glass-border)] outline-none"
              />
            )}

            {analyzeError && (
              <div className="text-xs font-medium text-red-500">{analyzeError}</div>
            )}

            <div className="flex items-center justify-end gap-2">
              {hasFormContent && (
                <button
                  type="button"
                  onClick={handleClearAnalyzer}
                  disabled={analyzing}
                  className="px-3.5 py-2 rounded-full text-xs font-semibold glass-micro inline-flex items-center gap-1.5 text-[var(--ink-secondary)] hover:opacity-90 disabled:opacity-50"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              )}

              <button
                type="submit"
                disabled={analyzing}
                className="px-4 py-2 rounded-full text-xs font-semibold text-white inline-flex items-center gap-1.5 shadow-sm disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg, #4B5EE8, #7C6BF0)' }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{analyzing ? 'Analyzing...' : 'Generate 2–3 Sentence Bullet'}</span>
              </button>
            </div>
          </form>

          {result && (
            <div className="pt-4 border-t border-[var(--glass-border)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold">Analyzed Revision Bullet</span>
                <div className="flex items-center gap-2">
                  <select
                    value={result.category}
                    onChange={(e) =>
                      setResult({ ...result, category: e.target.value as NewsCategory })
                    }
                    aria-label="Analyzed Note Category"
                    className="text-[11px] px-2.5 py-1 rounded-full glass-micro border border-[var(--glass-border)] outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full glass-micro text-[var(--ink-secondary)]">
                    Mode: {MODE_LABELS[result.mode]}
                  </span>
                </div>
              </div>

              <input
                type="text"
                value={result.title}
                onChange={(e) => setResult({ ...result, title: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl text-xs font-semibold glass-micro border border-[var(--glass-border)] outline-none"
              />

              <textarea
                rows={3}
                value={result.bulletSummary}
                onChange={(e) => setResult({ ...result, bulletSummary: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl text-xs leading-relaxed glass-micro border border-[var(--glass-border)] outline-none resize-y"
              />

              <input
                type="text"
                value={result.examHook}
                onChange={(e) => setResult({ ...result, examHook: e.target.value })}
                placeholder="Exam Hook (e.g. RBI Grade B Phase-1 GA / ESI)"
                className="w-full px-3.5 py-2 rounded-xl text-xs glass-micro border border-[var(--glass-border)] outline-none"
              />

              <div className="flex items-center justify-between gap-3">
                {saveSuccess ? (
                  <span
                    className="text-xs font-semibold inline-flex items-center gap-1"
                    style={{ color: 'var(--accent-success)' }}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Saved to your Admin profile</span>
                  </span>
                ) : (
                  <span className="text-[11px] text-[var(--ink-secondary)]">
                    You can edit the bullet above before saving.
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => void handleSaveNote()}
                  disabled={saving}
                  className="px-4 py-2 rounded-full text-xs font-semibold text-white inline-flex items-center gap-1.5 shadow-sm disabled:opacity-60"
                  style={{ backgroundColor: 'var(--accent-success)' }}
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  <span>{saving ? 'Saving...' : 'Save to Profile'}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {!user && (
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="glass-foreground rounded-2xl p-5 text-center space-y-2.5 border border-[var(--glass-border)] shadow-lg max-w-xs">
              <div
                className="w-10 h-10 rounded-full mx-auto flex items-center justify-center text-white"
                style={{ background: 'linear-gradient(135deg, #4B5EE8, #7C6BF0)' }}
              >
                <Lock className="w-4 h-4" />
              </div>
              <div className="text-sm font-bold">Analyzer Locked</div>
              <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                Sign in with your Administrator account to unlock the AI Bullet Analyzer and Live News feed.
              </p>
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="px-5 py-2 rounded-full text-xs font-semibold text-white shadow-sm"
                style={{ background: 'linear-gradient(135deg, #4B5EE8, #7C6BF0)' }}
              >
                Sign In to Unlock
              </button>
            </div>
          </div>
        )}
      </GlassSurface>

      {/* Mobile & Tablet Live Headlines (hidden on xl where side rail is always visible) */}
      <GlassSurface level="base" className="xl:hidden relative p-5 overflow-hidden">
        <div
          className={`space-y-3 ${!user ? 'blur-[5px] select-none pointer-events-none opacity-60' : ''}`}
          aria-hidden={!user}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Newspaper className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
              <h2 className="text-sm font-bold">Live Headlines</h2>
            </div>
            <button
              type="button"
              onClick={() => void loadMobileFeed(true)}
              disabled={loadingFeed}
              aria-label="Refresh Headlines"
              className="p-2 rounded-xl glass-micro"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingFeed ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {([{ id: 'all', label: 'All' }, ...CATEGORIES] as const).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setFeedFilter(cat.id)}
                className="px-2.5 py-1 rounded-full text-[11px] font-semibold"
                style={
                  feedFilter === cat.id
                    ? { backgroundColor: 'var(--accent-primary)', color: '#FFFFFF' }
                    : { backgroundColor: 'var(--glass-well)', color: 'var(--ink-secondary)' }
                }
              >
                {cat.label}
              </button>
            ))}
          </div>

          {visibleMobileFeed.length === 0 ? (
            <div className="glass-micro rounded-2xl p-4 text-xs text-[var(--ink-secondary)] text-center">
              {loadingFeed ? 'Loading headlines...' : 'No headlines in this category right now.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {visibleMobileFeed.map((item) => (
                <div
                  key={item.id}
                  className="glass-micro rounded-2xl p-3 space-y-1.5 border border-[var(--glass-border)]"
                >
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-[var(--ink-secondary)]">
                    {item.category} · {item.source}
                  </div>
                  <div className="text-xs font-semibold line-clamp-2">{item.title}</div>
                  <button
                    type="button"
                    onClick={() => handlePrefillFromMobileFeed(item)}
                    className="text-[11px] font-semibold inline-flex items-center gap-1"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Analyze →</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {!user && (
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="px-4 py-2 rounded-full text-xs font-semibold text-white inline-flex items-center gap-1.5 shadow-lg"
              style={{ background: 'linear-gradient(135deg, #4B5EE8, #7C6BF0)' }}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Sign In to View Live Headlines</span>
            </button>
          </div>
        )}
      </GlassSurface>

      {/* Saved Current Affairs Notebook */}
      <GlassSurface level="base" className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold">Saved Current Affairs Notebook</h2>

          <div className="flex flex-wrap gap-1.5">
            {([{ id: 'all', label: 'All' }, ...CATEGORIES] as const).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setNotesFilter(cat.id)}
                className="px-2.5 py-1 rounded-full text-[11px] font-semibold"
                style={
                  notesFilter === cat.id
                    ? { backgroundColor: 'var(--accent-primary)', color: '#FFFFFF' }
                    : { backgroundColor: 'var(--glass-well)', color: 'var(--ink-secondary)' }
                }
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {!user ? (
          <div className="glass-micro rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Lock className="w-4 h-4 text-[var(--ink-secondary)] shrink-0" />
              <div className="text-xs text-[var(--ink-secondary)]">
                Sign in with your Administrator account to view and manage your saved Current Affairs notes.
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="px-4 py-2 rounded-full text-xs font-semibold text-white shrink-0"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              Sign In
            </button>
          </div>
        ) : loadingNotes ? (
          <div className="text-xs text-[var(--ink-secondary)] py-4">Loading saved notes...</div>
        ) : notes.length === 0 ? (
          <div className="glass-micro rounded-2xl p-5 text-xs text-[var(--ink-secondary)] text-center">
            No saved notes yet. Analyze any headline from the Live News Stack and click “Save to Profile”.
          </div>
        ) : (
          <div className="space-y-3">
            {notes.map((note) => (
              <article
                key={note.id}
                className="glass-micro rounded-2xl p-4 space-y-2 border border-[var(--glass-border)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-[10px] text-[var(--ink-secondary)]">
                      <span className="uppercase font-bold" style={{ color: 'var(--accent-primary)' }}>
                        {note.category}
                      </span>
                      <span>·</span>
                      <span>{new Date(note.createdAt).toLocaleDateString('en-IN')}</span>
                    </div>
                    <h3 className="text-sm font-bold leading-snug">{note.title}</h3>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleCopyNote(note)}
                      aria-label="Copy Note"
                      className="p-1.5 rounded-xl hover:bg-[var(--glass-well)]"
                    >
                      {copiedId === note.id ? (
                        <Check className="w-3.5 h-3.5" style={{ color: 'var(--accent-success)' }} />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-[var(--ink-secondary)]" />
                      )}
                    </button>
                    {note.sourceUrl && (
                      <a
                        href={note.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Open Source Article"
                        className="p-1.5 rounded-xl hover:bg-[var(--glass-well)]"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-[var(--ink-secondary)]" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleDeleteNote(note.id)}
                      aria-label="Delete Note"
                      className="p-1.5 rounded-xl hover:bg-[var(--glass-well)] text-red-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-xs leading-relaxed">{note.bulletSummary}</p>

                {note.examHook && (
                  <div className="text-[11px] font-medium text-[var(--ink-secondary)] pt-1 border-t border-[var(--glass-border)]">
                    <span className="font-semibold">Exam Hook:</span> {note.examHook}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </GlassSurface>
    </div>
  );
}