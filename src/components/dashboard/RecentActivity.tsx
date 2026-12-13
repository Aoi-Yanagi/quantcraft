import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router';
import { GlassSurface } from '../surfaces/GlassSurface';
import { TOPICS } from '../../data/curriculum';

export function RecentActivity() {
  const navigate = useNavigate();

  return (
    <GlassSurface level="base" className="p-5 space-y-3.5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold tracking-tight">RBI Priority Shortcuts</h2>
        <button
          type="button"
          onClick={() => navigate('/shortcuts')}
          className="text-xs font-semibold inline-flex items-center gap-1"
          style={{ color: 'var(--accent-primary)' }}
        >
          View all 16 <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="space-y-2">
        {TOPICS.slice(0, 3).map((topic) => (
          <button
            key={topic.id}
            type="button"
            onClick={() => navigate('/shortcuts')}
            className="w-full glass-micro rounded-[18px] p-3 flex items-center justify-between gap-3 text-left hover:-translate-y-0.5 transition-transform"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-9 h-9 rounded-2xl flex items-center justify-center font-mono text-xs font-bold text-white shrink-0"
                style={{ background: 'linear-gradient(135deg, #4B5EE8, #7C6BF0)' }}
              >
                0{topic.rank}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate">{topic.name}</div>
                <div className="text-[11px] text-[var(--ink-secondary)] truncate">{topic.rbiWeight}</div>
              </div>
            </div>
            <span className="text-xs font-mono font-semibold shrink-0" style={{ color: 'var(--accent-primary)' }}>
              {topic.shortcuts.length} tricks
            </span>
          </button>
        ))}
      </div>
    </GlassSurface>
  );
}
