import { SPRINGS } from './springs';

export const pageTransition = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: SPRINGS.standardUI },
  exit: { opacity: 0, y: -6, transition: { duration: 0.16, ease: 'easeOut' as const } },
};

export const popoverTransition = {
  initial: { opacity: 0, y: 6, scale: 0.96 },
  animate: { opacity: 1, y: 0, scale: 1, transition: SPRINGS.quickControl },
  exit: { opacity: 0, y: 4, scale: 0.97, transition: { duration: 0.12, ease: 'easeOut' as const } },
};
