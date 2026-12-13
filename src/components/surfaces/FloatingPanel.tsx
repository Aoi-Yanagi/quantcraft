import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { SPRINGS } from '../../animations/springs';

interface FloatingPanelProps {
  children: ReactNode;
  className?: string;
  layoutId?: string;
  layoutRoot?: boolean;
}

export function FloatingPanel({ children, className = '', layoutId, layoutRoot }: FloatingPanelProps) {
  return (
    <motion.div
      layout
      layoutId={layoutId}
      layoutRoot={layoutRoot}
      transition={SPRINGS.standardUI}
      style={{ borderRadius: 24 }}
      className={`glass-base ${className}`}
    >
      {children}
    </motion.div>
  );
}
