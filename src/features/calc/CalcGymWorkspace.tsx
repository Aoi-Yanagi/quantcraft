import { useState } from 'react';
import { GlassSurface } from '../../components/surfaces/GlassSurface';
import { generateCalcDrill, type CalcCategory } from '../../lib/generators';
import { useUiStore } from '../../store/uiStore';

const TABS: { id: CalcCategory; label: string }[] = [
  { id: 'squares', label: 'Squares 1–50' },
  { id: 'cubes', label: 'Cubes 1–30' },
  { id: 'sqroot', label: '√ Roots' },
  { id: 'cuberoot', label: '∛ Roots' },
  { id: 'fractions', label: 'Fractions → %' },
  { id: 'vedic', label: 'Vedic ×' },
];

export function CalcGymWorkspace() {
  const [tab, setTab] = useState<CalcCategory>('squares');
  const [drill, setDrill] = useState(() => generateCalcDrill('squares'));
  const [input, setInput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const incrementDrills = useUiStore((s) => s.incrementDrills);

  const switchTab = (next: CalcCategory) => {
    setTab(next);
    setDrill(generateCalcDrill(next));
    setInput('');
    setShowHint(false);
    setFeedback(null);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim().replace('%', '') === drill.answer) {
      setStreak((s) => s + 1);
      incrementDrills();
      setFeedback({ ok: true, text: `Exact · ${drill.prompt} = ${drill.answer}` });
      setDrill(generateCalcDrill(tab));
      setInput('');
      setShowHint(false);
    } else {
      setStreak(0);
      setFeedback({ ok: false, text: `Expected ${drill.answer}. Check the shortcut trick below.` });
      setShowHint(true);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div className="flex items-end justify-between">
        <div>
          <div className="text-xs font-semibold text-[var(--ink-secondary)]">Procedural Speed Engine</div>
          <h1 className="serif-editorial text-4xl font-normal">Calculation Gym</h1>
        </div>
        <div className="glass-micro rounded-full px-3.5 py-1 text-xs font-semibold tabular-nums-strict">
          Streak: {streak}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-[20px] glass-base">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => switchTab(t.id)}
            className={`px-3 py-1.5 rounded-2xl text-xs font-semibold ${
              tab === t.id ? 'bg-[var(--active-pill)] text-[var(--accent-primary)] shadow-sm' : 'text-[var(--ink-secondary)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <GlassSurface level="base" className="p-8 text-center space-y-5">
        <div className="text-5xl font-bold tabular-nums-strict">{drill.prompt}</div>
        <form onSubmit={onSubmit} className="flex gap-2 max-w-xs mx-auto">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            inputMode="decimal"
            placeholder="Answer"
            className="flex-1 px-4 py-2.5 rounded-full glass-micro text-center font-bold tabular-nums-strict"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-full text-xs font-semibold text-white"
            style={{ background: 'linear-gradient(135deg, #4B5EE8, #7C6BF0)' }}
          >
            Check
          </button>
        </form>
        {feedback && (
          <div className="text-xs font-semibold" style={{ color: feedback.ok ? 'var(--accent-success)' : 'var(--accent-danger)' }}>
            {feedback.text}
          </div>
        )}
        <div className="flex justify-center gap-3">
          <button type="button" onClick={() => setShowHint((h) => !h)} className="px-4 py-1.5 rounded-full text-xs font-semibold glass-micro">
            {showHint ? 'Hide Trick' : 'Reveal Trick'}
          </button>
          <button
            type="button"
            onClick={() => {
              setDrill(generateCalcDrill(tab));
              setInput('');
              setShowHint(false);
              setFeedback(null);
            }}
            className="px-4 py-1.5 rounded-full text-xs font-semibold text-[var(--ink-secondary)]"
          >
            Skip →
          </button>
        </div>
        {showHint && (
          <div className="rounded-2xl bg-[var(--glass-well)] p-3.5 text-xs text-left">
            <strong>Mental Shortcut:</strong> {drill.hint}
          </div>
        )}
      </GlassSurface>
    </div>
  );
}
