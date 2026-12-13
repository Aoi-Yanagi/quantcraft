import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Auto-contracts the bottom floating glass dock after `idleMs` (5s) of inactivity
 * or on downward scroll, and expands immediately on any upward scroll or tap.
 */
export function useFloatingDock(idleMs = 5000) {
  const [contracted, setContracted] = useState(false);
  const hoveringRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const lastYRef = useRef(0);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const armTimer = useCallback(() => {
    clearTimer();
    if (hoveringRef.current) return;
    timerRef.current = window.setTimeout(() => {
      if (!hoveringRef.current) setContracted(true);
    }, idleMs);
  }, [clearTimer, idleMs]);

  const expand = useCallback(() => {
    setContracted(false);
    armTimer();
  }, [armTimer]);

  const collapse = useCallback(() => {
    clearTimer();
    setContracted(true);
  }, [clearTimer]);

  useEffect(() => {
    let raf = false;
    const onScroll = () => {
      if (raf) return;
      raf = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - lastYRef.current;
        if (delta > 10 && y > 28) collapse();
        else if (delta <= -3) expand();
        lastYRef.current = y;
        raf = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    armTimer();
    return () => {
      window.removeEventListener('scroll', onScroll);
      clearTimer();
    };
  }, [armTimer, clearTimer, collapse, expand]);

  return {
    contracted,
    expand,
    onPointerEnter: () => { hoveringRef.current = true; clearTimer(); },
    onPointerLeave: () => { hoveringRef.current = false; armTimer(); },
  };
}
