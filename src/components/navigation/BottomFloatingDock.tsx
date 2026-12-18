import { Home, Grid3X3, Zap, Layers, Newspaper, ChevronUp } from 'lucide-react';
import { LayoutGroup, motion } from 'motion/react';
import { useLocation, useNavigate } from 'react-router';
import { useFloatingDock } from '../../hooks/useFloatingDock';
import { useUiStore } from '../../store/uiStore';
import { SPRINGS } from '../../animations/springs';

const DOCK_ITEMS = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/grid', label: '4×4', icon: Grid3X3 },
  { path: '/calc', label: 'Gym', icon: Zap },
  { path: '/shortcuts', label: 'Shortcuts', icon: Layers },
  { path: '/news', label: 'News', icon: Newspaper },
] as const;

export function BottomFloatingDock() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const streakDays = useUiStore((s) => s.streakDays);
  const { contracted, expand, onPointerEnter, onPointerLeave } = useFloatingDock(5000);
  const activeItem = DOCK_ITEMS.find((i) => i.path === pathname) ?? DOCK_ITEMS[0];

  return (
    <div className="fixed bottom-5 inset-x-0 z-40 flex justify-center pointer-events-none px-4">
      <motion.nav
        layout
        layoutRoot
        transition={SPRINGS.standardUI}
        style={{ borderRadius: 9999 }}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        aria-label="Floating Bottom Navigation"
        className="glass-foreground pointer-events-auto px-2 py-1.5"
      >
        {contracted ? (
          <button
            type="button"
            onClick={expand}
            aria-label="Expand Floating Navigation"
            className="flex items-center gap-2.5 px-3 py-1 text-xs font-semibold"
          >
            <span className="w-2 h-2 rounded-full bg-[var(--accent-primary)]" />
            <span>{activeItem.label}</span>
            <span className="font-mono text-[11px] text-[var(--ink-secondary)] tabular-nums-strict">
              {streakDays}d
            </span>
            <ChevronUp className="w-3.5 h-3.5 text-[var(--ink-secondary)]" />
          </button>
        ) : (
          <LayoutGroup id="bottom-dock">
            <div className="flex items-center gap-1">
              {DOCK_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.path;
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => navigate(item.path)}
                    aria-current={active ? 'page' : undefined}
                    className="relative flex items-center gap-2 px-3 py-2 rounded-full text-xs font-semibold"
                    style={{ color: active ? 'var(--accent-primary)' : 'var(--ink-secondary)' }}
                  >
                    {active && (
                      <motion.span
                        layoutId="dock-active-pill"
                        transition={SPRINGS.standardUI}
                        style={{ borderRadius: 9999 }}
                        className="absolute inset-0 bg-[var(--active-pill)] shadow-sm"
                      />
                    )}
                    <Icon className="w-4 h-4 relative z-10" />
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        )}
      </motion.nav>
    </div>
  );
}