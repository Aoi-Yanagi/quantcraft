import { useEffect, useMemo, useRef, useState } from 'react';
import { Dialog } from 'radix-ui';
import { AnimatePresence, motion } from 'motion/react';
import { Search } from 'lucide-react';
import { useNavigate } from 'react-router';
import { TOPICS } from '../../data/curriculum';
import { useUiStore } from '../../store/uiStore';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const PALETTE_SPRING = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 28,
  mass: 0.78,
};

export function CommandPalette() {
  const open = useUiStore((s) => s.commandOpen);
  const origin = useUiStore((s) => s.commandOrigin);
  const setOpen = useUiStore((s) => s.setCommandOpen);
  const setActiveTopicId = useUiStore((s) => s.setActiveTopicId);
  const reduced = useReducedMotion();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) {
          setOpen(false);
        } else {
          setOpen(true, null);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  useEffect(() => {
    if (open) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
    setQuery('');
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const all = TOPICS.flatMap((t) => [
      {
        id: t.id,
        topicId: t.id,
        tag: `Tier ${t.tier}`,
        title: t.name,
        sub: t.rbiWeight,
        path: '/shortcuts',
      },
      ...t.shortcuts.map((s) => ({
        id: s.id,
        topicId: t.id,
        tag: 'Shortcut',
        title: s.title,
        sub: `${t.name} · ${s.tradTime} → ${s.fastTime}`,
        path: '/shortcuts',
      })),
    ]);
    return (
      q
        ? all.filter(
            (i) => i.title.toLowerCase().includes(q) || i.sub.toLowerCase().includes(q)
          )
        : all
    ).slice(0, 10);
  }, [query]);

  // Compute offset from resting palette center to the clicked search icon so it unfurls directly from the icon
  const iconOffset = useMemo(() => {
    if (typeof window === 'undefined' || !origin) {
      return { x: 0, y: -24 };
    }
    const targetCenterX = window.innerWidth / 2;
    const targetCenterY = window.innerHeight * 0.14 + 170;
    return {
      x: origin.x - targetCenterX,
      y: origin.y - targetCenterY,
    };
  }, [origin]);

  return (
    <Dialog.Root open={open} onOpenChange={(next) => setOpen(next)}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduced ? 0.1 : 0.22 }}
                className="fixed inset-0 z-50"
                style={{ backgroundColor: 'var(--scrim-fill)' }}
              />
            </Dialog.Overlay>

            <div className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4 pointer-events-none">
              <Dialog.Content asChild forceMount aria-label="Search Shortcuts and Topics">
                <motion.div
                  initial={
                    reduced
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          x: iconOffset.x,
                          y: iconOffset.y,
                          scale: 0.14,
                          borderRadius: 9999,
                        }
                  }
                  animate={
                    reduced
                      ? { opacity: 1 }
                      : {
                          opacity: 1,
                          x: 0,
                          y: 0,
                          scale: 1,
                          borderRadius: 24,
                        }
                  }
                  exit={
                    reduced
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          x: iconOffset.x,
                          y: iconOffset.y,
                          scale: 0.14,
                          borderRadius: 9999,
                        }
                  }
                  transition={reduced ? { duration: 0.12 } : PALETTE_SPRING}
                  style={{ borderRadius: 24 }}
                  className="pointer-events-auto w-full max-w-xl glass-foreground overflow-hidden"
                >
                  <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--glass-border)]">
                    <Search className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                    <input
                      ref={inputRef}
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search 16 RBI topics & shortcuts…"
                      className="flex-1 bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
                    />
                    <Dialog.Close className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-[var(--glass-well)] text-[var(--ink-secondary)] cursor-pointer">
                      ESC
                    </Dialog.Close>
                  </div>

                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: reduced ? 0 : 0.05, duration: 0.18 }}
                    className="max-h-[50vh] overflow-y-auto p-2 space-y-1"
                  >
                    {results.length === 0 ? (
                      <div className="px-4 py-6 text-center text-xs text-[var(--ink-secondary)]">
                        No matching RBI or Bank topics found.
                      </div>
                    ) : (
                      results.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => {
                            setOpen(false);
                            setActiveTopicId(r.topicId);
                            navigate(r.path);
                          }}
                          className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl hover:bg-[var(--glass-well)] text-left transition-colors cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-semibold truncate">{r.title}</div>
                            <div className="text-[11px] text-[var(--ink-secondary)] truncate">
                              {r.sub}
                            </div>
                          </div>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[var(--glass-well)] text-[var(--ink-secondary)] shrink-0">
                            {r.tag}
                          </span>
                        </button>
                      ))
                    )}
                  </motion.div>
                </motion.div>
              </Dialog.Content>
            </div>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
