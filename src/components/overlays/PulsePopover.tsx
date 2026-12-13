import { Popover } from 'radix-ui';
import { Bell } from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router';
import { useUiStore } from '../../store/uiStore';
import { popoverTransition } from '../../animations/transitions';

export function PulsePopover() {
  const streakDays = useUiStore((s) => s.streakDays);
  const examTrack = useUiStore((s) => s.examTrack);
  const navigate = useNavigate();

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label="Daily Study Pulse"
          className="w-10 h-10 rounded-full glass-micro flex items-center justify-center relative"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)]" />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content sideOffset={10} align="end" asChild>
          <motion.div
            {...popoverTransition}
            className="z-50 w-72 glass-foreground rounded-[22px] p-4 space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">Daily Study Pulse</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[var(--glass-well)] text-[var(--ink-secondary)]">
                {examTrack}
              </span>
            </div>
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
              {streakDays}-day streak active. Complete today’s 4×4 matrix under 60s to keep your RBI speed benchmark sharp.
            </p>
            <button
              type="button"
              onClick={() => navigate('/grid')}
              className="w-full py-2 rounded-full text-xs font-semibold text-white"
              style={{ background: 'linear-gradient(135deg, #4B5EE8, #7C6BF0)' }}
            >
              Launch Daily 4×4
            </button>
          </motion.div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
