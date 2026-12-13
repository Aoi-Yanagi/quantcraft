import { useState } from 'react';
import { Grid3X3, Zap, Layers, SlidersHorizontal, ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router';
import { ExpandableSurface } from '../surfaces/ExpandableSurface';

const ACTIONS = [
  { label: 'Daily 4×4', desc: 'Deterministic daily 16-number speed grid', path: '/grid', icon: Grid3X3 },
  { label: 'Calc Gym', desc: 'Squares 1–50, cubes 1–30, exact roots & fractions', path: '/calc', icon: Zap },
  { label: 'Shortcuts', desc: 'All 16 RBI-first & Bank topics with worked examples', path: '/shortcuts', icon: Layers },
  { label: 'Settings', desc: 'High-contrast mode & exam track preferences', path: '/settings', icon: SlidersHorizontal },
] as const;

/**
 * Implements the Playbook's signature Quick Access shared-element expansion:
 * tapping the card smoothly morphs the same glass surface into a full launcher panel.
 */
export function QuickAccess() {
  const [expanded, setExpanded] = useState(false);
  const navigate = useNavigate();

  return (
    <ExpandableSurface
      layoutId="quick-access-surface"
      title="Quick Access Workspace"
      expanded={expanded}
      onOpen={() => setExpanded(true)}
      onClose={() => setExpanded(false)}
      preview={
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold tracking-tight">Quick Access</h2>
            <span className="text-xs font-medium text-[var(--ink-secondary)]">Tap to expand</span>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {ACTIONS.map((a) => {
              const Icon = a.icon;
              return (
                <div key={a.label} className="flex flex-col items-center gap-2">
                  <div className="w-14 h-14 rounded-[18px] glass-micro flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium text-[var(--ink-secondary)]">{a.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      }
      detail={
        <div className="space-y-5">
          <div>
            <div className="text-xs font-mono text-[var(--ink-secondary)]">QUICK ACCESS</div>
            <h2 className="serif-editorial text-4xl font-normal mt-1">Jump straight into practice</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ACTIONS.map((a) => {
              const Icon = a.icon;
              return (
                <button
                  key={a.label}
                  type="button"
                  onClick={() => {
                    setExpanded(false);
                    navigate(a.path);
                  }}
                  className="glass-micro rounded-[20px] p-4 text-left flex items-start justify-between gap-3 hover:-translate-y-0.5 transition-transform"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 font-semibold text-sm">
                      <Icon className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                      <span>{a.label}</span>
                    </div>
                    <p className="text-xs text-[var(--ink-secondary)]">{a.desc}</p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      }
    />
  );
}
