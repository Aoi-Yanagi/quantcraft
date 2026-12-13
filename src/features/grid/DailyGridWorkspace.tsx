import { useEffect, useMemo, useState } from 'react';
import { GlassSurface } from '../../components/surfaces/GlassSurface';
import { buildGridTargets, generate4x4Matrix, getTodaySeed, type GridMode } from '../../lib/generators';
import { useUiStore } from '../../store/uiStore';

const MODES: { id: GridMode; label: string }[] = [
  { id: 'rows', label: 'Rows' },
  { id: 'cols', label: 'Cols' },
  { id: 'diags', label: 'Diagonals' },
  { id: 'alt', label: '+ − + −' },
];

export function DailyGridWorkspace() {
  const [seed, setSeed] = useState(getTodaySeed);
  const [mode, setMode] = useState<GridMode>('rows');
  const [step, setStep] = useState(0);
  const [input, setInput] = useState('');
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const incrementDrills = useUiStore((s) => s.incrementDrills);

  const matrix = useMemo(() => generate4x4Matrix(seed), [seed]);
  const targets = useMemo(() => buildGridTargets(matrix, mode), [matrix, mode]);
  const current = targets[step] ?? targets[0];
  const activeCells = useMemo(() => new Set(completed ? [] : current.cells), [completed, current]);

  useEffect(() => {
    if (!started || completed) return;
    const id = window.setInterval(() => setElapsed((t) => t + 0.1), 100);
    return () => window.clearInterval(id);
  }, [started, completed]);

  const reset = (nextSeed: number, nextMode: GridMode) => {
    setSeed(nextSeed);
    setMode(nextMode);
    setStep(0);
    setInput('');
    setStarted(false);
    setCompleted(false);
    setElapsed(0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!started) setStarted(true);
    if (parseInt(input.trim(), 10) === current.answer) {
      setInput('');
      if (step + 1 >= targets.length) {
        setCompleted(true);
        incrementDrills();
      } else {
        setStep((s) => s + 1);
      }
    } else {
      setInput('');
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-[var(--ink-secondary)]">Stage 0 · Daily Conditioning</div>
          <h1 className="serif-editorial text-4xl font-normal">Daily 4×4 Matrix</h1>
        </div>
        <button
          type="button"
          onClick={() => reset(Math.floor(Math.random() * 900000) + 100000, mode)}
          className="px-4 py-2 rounded-full text-xs font-semibold text-white"
          style={{ background: 'linear-gradient(135deg, #4B5EE8, #7C6BF0)' }}
        >
          New 4×4
        </button>
      </div>

      <GlassSurface level="base" className="p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-mono text-[var(--ink-secondary)] tabular-nums-strict">
            Seed #{seed} · Step {Math.min(step + 1, targets.length)}/{targets.length}
          </span>
          <div className="flex gap-1 p-1 rounded-full bg-[var(--glass-well)] text-xs">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => reset(seed, m.id)}
                className={`px-3 py-1 rounded-full font-semibold ${
                  mode === m.id ? 'bg-[var(--active-pill)] text-[var(--accent-primary)] shadow-sm' : 'text-[var(--ink-secondary)]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2.5 max-w-sm mx-auto">
          {matrix.map((row, r) =>
            row.map((val, c) => {
              const isActive = activeCells.has(`${r}-${c}`);
              return (
                <div
                  key={`${r}-${c}`}
                  className={`aspect-square rounded-[18px] flex items-center justify-center text-xl font-bold tabular-nums-strict transition-transform ${
                    isActive ? 'text-white scale-105 shadow-md' : 'glass-micro'
                  }`}
                  style={isActive ? { background: 'linear-gradient(135deg, #4B5EE8, #7C6BF0)' } : undefined}
                >
                  {val}
                </div>
              );
            }),
          )}
        </div>

        {completed ? (
          <div className="rounded-2xl bg-[var(--glass-well)] p-4 text-center space-y-2">
            <div className="text-sm font-bold" style={{ color: 'var(--accent-success)' }}>
              Grid Cleared in {elapsed.toFixed(1)}s!
            </div>
            <button
              type="button"
              onClick={() => reset(Math.floor(Math.random() * 900000) + 100000, mode)}
              className="px-4 py-2 rounded-full text-xs font-semibold text-white"
              style={{ background: 'linear-gradient(135deg, #4B5EE8, #7C6BF0)' }}
            >
              Play Another 4×4
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="rounded-2xl bg-[var(--glass-well)] p-3.5 space-y-2.5">
            <div className="flex justify-between text-xs">
              <span>
                {current.label}: <strong className="tabular-nums-strict">{current.expr}</strong>
              </span>
              <span className="font-mono font-semibold tabular-nums-strict" style={{ color: 'var(--accent-primary)' }}>
                {elapsed.toFixed(1)}s
              </span>
            </div>
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => {
                  if (!started) setStarted(true);
                  setInput(e.target.value);
                }}
                inputMode="numeric"
                placeholder="Type sum & press Enter"
                className="flex-1 px-4 py-2.5 rounded-full glass-micro text-sm font-semibold tabular-nums-strict"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-full text-xs font-semibold text-white"
                style={{ background: 'linear-gradient(135deg, #4B5EE8, #7C6BF0)' }}
              >
                Check
              </button>
            </div>
          </form>
        )}
      </GlassSurface>
    </div>
  );
}
