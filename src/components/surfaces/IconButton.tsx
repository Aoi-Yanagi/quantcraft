import type { MouseEvent, ReactNode } from 'react';
import { motion } from 'motion/react';
import { SPRINGS } from '../../animations/springs';

interface IconButtonProps {
  label: string;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  children: ReactNode;
  className?: string;
  ariaPressed?: boolean;
}

/* Micro control: tactile compression without expensive per-button backdrop-filter */
export function IconButton({
  label,
  onClick,
  children,
  className = '',
  ariaPressed,
}: IconButtonProps) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      aria-pressed={ariaPressed}
      title={label}
      onClick={onClick}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.94 }}
      transition={SPRINGS.quickControl}
      className={`w-10 h-10 rounded-full glass-micro flex items-center justify-center text-[var(--ink-primary)] cursor-pointer ${className}`}
    >
      {children}
    </motion.button>
  );
}
