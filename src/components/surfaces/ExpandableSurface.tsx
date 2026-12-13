import { useEffect, useRef, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { SPRINGS } from '../../animations/springs';

interface ExpandableSurfaceProps {
  layoutId: string;
  expanded: boolean;
  onOpen: () => void;
  onClose: () => void;
  title: string;
  preview: ReactNode;
  detail: ReactNode;
}

/**
 * Playbook Signature Interaction: Liquid-Glass Shared-Element Expansion.
 * Uses Motion layoutId with inline borderRadius for distortion-free morphs,
 * independent content entrance, Escape/outside-click dismissal, and focus restoration.
 */
export function ExpandableSurface({
  layoutId,
  expanded,
  onOpen,
  onClose,
  title,
  preview,
  detail,
}: ExpandableSurfaceProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const wasExpandedRef = useRef(false);

  useEffect(() => {
    if (expanded) {
      wasExpandedRef.current = true;
      closeBtnRef.current?.focus();
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    } else if (wasExpandedRef.current) {
      wasExpandedRef.current = false;
      triggerRef.current?.focus();
    }
  }, [expanded, onClose]);

  return (
    <>
      <motion.button
        ref={triggerRef}
        type="button"
        layoutId={layoutId}
        onClick={onOpen}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.98 }}
        transition={SPRINGS.largeSurface}
        style={{ borderRadius: 24 }}
        className="w-full text-left glass-base p-5 cursor-pointer"
      >
        {preview}
      </motion.button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            style={{ backgroundColor: 'var(--scrim-fill)' }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              layoutId={layoutId}
              transition={SPRINGS.largeSurface}
              style={{ borderRadius: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[84vh] overflow-y-auto glass-foreground p-6 sm:p-7 relative"
            >
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label={`Close ${title}`}
                className="absolute top-5 right-5 w-9 h-9 rounded-full glass-micro flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.06, duration: 0.18 }}
              >
                {detail}
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
