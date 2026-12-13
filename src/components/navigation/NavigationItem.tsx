import type { LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { SPRINGS } from '../../animations/springs';

interface NavigationItemProps {
  icon: LucideIcon;
  label: string;
  active: boolean;
  compact?: boolean;
  onClick: () => void;
}

export function NavigationItem({ icon: Icon, label, active, compact = false, onClick }: NavigationItemProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.97 }}
      transition={SPRINGS.quickControl}
      aria-current={active ? 'page' : undefined}
      className="relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-colors"
      style={{ color: active ? 'var(--accent-primary)' : 'var(--ink-secondary)' }}
    >
      {active && (
        <motion.span
          layoutId="sidebar-active-pill"
          transition={SPRINGS.standardUI}
          style={{ borderRadius: 16 }}
          className="absolute inset-0 bg-[var(--active-pill)] shadow-sm border border-white/80"
        />
      )}
      <Icon className="w-4 h-4 relative z-10 shrink-0" />
      {!compact && <span className="relative z-10 truncate">{label}</span>}
    </motion.button>
  );
}
