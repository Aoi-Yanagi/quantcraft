/* Playbook Section 03: Centralized Spring Presets */
export const SPRINGS = {
  quickControl: { type: 'spring' as const, stiffness: 400, damping: 32, mass: 0.6 },
  standardUI: { type: 'spring' as const, stiffness: 320, damping: 30, mass: 0.8 },
  largeSurface: { type: 'spring' as const, stiffness: 240, damping: 28, mass: 1.0 },
  ambient: { type: 'spring' as const, stiffness: 120, damping: 20, mass: 1.0 },
} as const;
