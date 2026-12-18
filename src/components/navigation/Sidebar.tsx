import { Home, Grid3X3, Zap, Layers, Newspaper, Settings, ChevronsUpDown } from 'lucide-react';
import { LayoutGroup } from 'motion/react';
import { useLocation, useNavigate } from 'react-router';
import { FloatingPanel } from '../surfaces/FloatingPanel';
import { NavigationItem } from './NavigationItem';
import { useUiStore } from '../../store/uiStore';

const NAV_ITEMS = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/grid', label: 'Daily 4×4', icon: Grid3X3 },
  { path: '/calc', label: 'Calc Gym', icon: Zap },
  { path: '/shortcuts', label: 'Shortcuts', icon: Layers },
  { path: '/news', label: 'News & CA', icon: Newspaper },
  { path: '/settings', label: 'Settings', icon: Settings },
] as const;

export function Sidebar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const examTrack = useUiStore((s) => s.examTrack);
  const streakDays = useUiStore((s) => s.streakDays);
  const cycleExamTrack = useUiStore((s) => s.cycleExamTrack);

  return (
    <aside className="hidden md:flex flex-col md:w-20 lg:w-60 shrink-0 sticky top-6 h-[calc(100vh-3rem)]">
      <FloatingPanel className="flex flex-col justify-between h-full p-3 lg:p-4">
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-3 px-1.5 pt-1 text-left"
          >
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center serif-editorial font-bold text-lg text-white shadow-sm shrink-0"
              style={{ background: 'linear-gradient(135deg, #4B5EE8, #7C6BF0)' }}
            >
              Q
            </div>
            <div className="hidden lg:block min-w-0">
              <div className="text-sm font-bold tracking-tight">QuantCraft</div>
              <div className="text-[11px] text-[var(--ink-secondary)] truncate">{examTrack}</div>
            </div>
          </button>

          <LayoutGroup id="sidebar-nav">
            <nav className="space-y-1" aria-label="Primary Sidebar Navigation">
              {NAV_ITEMS.map((item) => (
                <NavigationItem
                  key={item.path}
                  icon={item.icon}
                  label={item.label}
                  active={pathname === item.path}
                  onClick={() => navigate(item.path)}
                />
              ))}
            </nav>
          </LayoutGroup>
        </div>

        <div className="glass-micro rounded-[18px] p-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
              style={{ background: 'linear-gradient(135deg, #4B5EE8, #7C6BF0)' }}
            >
              QC
            </div>
            <div className="hidden lg:block min-w-0">
              <div className="text-xs font-semibold truncate">Aspirant</div>
              <div className="text-[11px] font-medium" style={{ color: 'var(--accent-success)' }}>
                {streakDays}-day streak
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={cycleExamTrack}
            aria-label="Switch Exam Track"
            className="hidden lg:flex p-1.5 rounded-xl hover:bg-[var(--glass-well)]"
          >
            <ChevronsUpDown className="w-3.5 h-3.5 text-[var(--ink-secondary)]" />
          </button>
        </div>
      </FloatingPanel>
    </aside>
  );
}