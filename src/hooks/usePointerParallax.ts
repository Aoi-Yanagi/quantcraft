import { useEffect } from 'react';
import { useMotionValue, useSpring, type MotionValue } from 'motion/react';
import { useReducedMotion } from './useReducedMotion';
import { SPRINGS } from '../animations/springs';

/**
 * Restrained pointer parallax driven by MotionValues (zero React rerenders per frame).
 * Automatically disabled on touch-only viewports and when prefers-reduced-motion is active.
 */
export function usePointerParallax(amplitude = 8): { x: MotionValue<number>; y: MotionValue<number> } {
  const reduced = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, SPRINGS.ambient);
  const y = useSpring(rawY, SPRINGS.ambient);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (reduced || !finePointer) {
      rawX.set(0);
      rawY.set(0);
      return;
    }

    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      rawX.set(nx * amplitude);
      rawY.set(ny * amplitude);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [amplitude, rawX, rawY, reduced]);

  return { x, y };
}
