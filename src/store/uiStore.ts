import { flushSync } from 'react-dom';
import { create } from 'zustand';

export type ExamTrack = 'RBI Grade B' | 'RBI Assistant' | 'SBI / IBPS PO';
export type ThemeMode = 'light' | 'dark';

export interface PointOrigin {
  x: number;
  y: number;
}

interface UiState {
  examTrack: ExamTrack;
  theme: ThemeMode;
  highContrast: boolean;
  drillsSolved: number;
  streakDays: number;
  masteredIds: string[];
  commandOpen: boolean;
  commandOrigin: PointOrigin | null;
  activeTopicId: string | null;
  cycleExamTrack: () => void;
  setTheme: (theme: ThemeMode) => void;
  toggleThemeWithTransition: (origin?: PointOrigin) => void;
  toggleHighContrast: () => void;
  toggleMastered: (id: string) => void;
  incrementDrills: () => void;
  setCommandOpen: (open: boolean, origin?: PointOrigin | null) => void;
  openCommandFromElement: (el?: HTMLElement | null) => void;
  setActiveTopicId: (topicId: string | null) => void;
}

const TRACKS: ExamTrack[] = ['RBI Grade B', 'RBI Assistant', 'SBI / IBPS PO'];
const THEME_STORAGE_KEY = 'quantcraft-theme';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyThemeToDocument(theme: ThemeMode) {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = theme;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

const initialTheme = getInitialTheme();
applyThemeToDocument(initialTheme);

export const useUiStore = create<UiState>((set, get) => ({
  examTrack: 'RBI Grade B',
  theme: initialTheme,
  highContrast: false,
  drillsSolved: 24,
  streakDays: 7,
  masteredIds: ['di-frac', 'quad-sign'],
  commandOpen: false,
  commandOrigin: null,
  activeTopicId: null,

  cycleExamTrack: () =>
    set((s) => ({ examTrack: TRACKS[(TRACKS.indexOf(s.examTrack) + 1) % TRACKS.length] })),

  setTheme: (theme) => {
    applyThemeToDocument(theme);
    set({ theme });
  },

  toggleThemeWithTransition: (origin) => {
    const nextTheme: ThemeMode = get().theme === 'dark' ? 'light' : 'dark';
    const commit = () => {
      applyThemeToDocument(nextTheme);
      set({ theme: nextTheme });
    };

    if (typeof window === 'undefined' || typeof document === 'undefined') {
      commit();
      return;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const startViewTransition = (
      document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      }
    ).startViewTransition;

    if (prefersReducedMotion || typeof startViewTransition !== 'function') {
      commit();
      return;
    }

    const x = origin?.x ?? window.innerWidth - 48;
    const y = origin?.y ?? 36;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = startViewTransition.call(document, () => {
      flushSync(commit);
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 560,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      })
      .catch(() => {
        // Fallback already committed via flushSync
      });
  },

  toggleHighContrast: () =>
    set((s) => {
      const next = !s.highContrast;
      document.documentElement.classList.toggle('high-contrast', next);
      return { highContrast: next };
    }),

  toggleMastered: (id) =>
    set((s) => ({
      masteredIds: s.masteredIds.includes(id)
        ? s.masteredIds.filter((x) => x !== id)
        : [...s.masteredIds, id],
    })),

  incrementDrills: () => set((s) => ({ drillsSolved: s.drillsSolved + 1 })),

  setCommandOpen: (commandOpen, origin) =>
    set((s) => ({
      commandOpen,
      commandOrigin: origin !== undefined ? origin : s.commandOrigin,
    })),

  openCommandFromElement: (el) => {
    if (el) {
      const rect = el.getBoundingClientRect();
      set({
        commandOrigin: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
        commandOpen: true,
      });
    } else {
      set({ commandOrigin: null, commandOpen: true });
    }
  },

  setActiveTopicId: (activeTopicId) => set({ activeTopicId }),
}));
