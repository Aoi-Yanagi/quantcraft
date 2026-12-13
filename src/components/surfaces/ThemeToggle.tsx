import type { MouseEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Moon, Sun } from 'lucide-react';
import { IconButton } from './IconButton';
import { useUiStore } from '../../store/uiStore';
import { SPRINGS } from '../../animations/springs';

export function ThemeToggle() {
  const theme = useUiStore((s) => s.theme);
  const toggleThemeWithTransition = useUiStore((s) => s.toggleThemeWithTransition);
  const isDark = theme === 'dark';

  const handleToggle = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    toggleThemeWithTransition({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  return (
    <IconButton
      label={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
      ariaPressed={isDark}
      onClick={handleToggle}
      className="relative overflow-hidden"
    >
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.span
            key="sun"
            initial={{ opacity: 0, rotate: -70, scale: 0.55 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: 70, scale: 0.55 }}
            transition={SPRINGS.quickControl}
            className="flex items-center justify-center"
          >
            <Sun className="w-4 h-4" />
          </motion.span>
        ) : (
          <motion.span
            key="moon"
            initial={{ opacity: 0, rotate: 70, scale: 0.55 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: -70, scale: 0.55 }}
            transition={SPRINGS.quickControl}
            className="flex items-center justify-center"
          >
            <Moon className="w-4 h-4" />
          </motion.span>
        )}
      </AnimatePresence>
    </IconButton>
  );
}
