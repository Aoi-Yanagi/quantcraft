import { motion } from 'motion/react';
import { usePointerParallax } from '../../hooks/usePointerParallax';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface FloatingOrbProps {
  metric: number;
  label: string;
  onClick?: () => void;
}

/**
 * Lazy-loaded CSS/SVG iridescent sphere (no Three.js bundle overhead).
 * Restrained ambient drift + MotionValue pointer parallax, disabled under reduced motion.
 */
export default function FloatingOrb({ metric, label, onClick }: FloatingOrbProps) {
  const { x, y } = usePointerParallax(8);
  const reduced = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={onClick}
      style={{ x, y }}
      animate={reduced ? undefined : { y: [0, -6, 0], rotate: [0, 1.5, 0] }}
      transition={reduced ? undefined : { duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      className="iridescent-orb w-40 h-40 sm:w-48 sm:h-48 flex flex-col items-center justify-center text-white select-none shrink-0"
    >
      <span className="text-[11px] uppercase tracking-widest opacity-90 font-semibold">{label}</span>
      <span className="text-4xl font-bold tabular-nums-strict">{metric}</span>
      <span className="text-[11px] opacity-90 mt-0.5">Tap to train</span>
    </motion.button>
  );
}
