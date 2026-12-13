import type { HTMLAttributes, ReactNode } from 'react';

export type SurfaceLevel = 'base' | 'foreground' | 'micro';

interface GlassSurfaceProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  level?: SurfaceLevel;
  className?: string;
}

const LEVEL_CLASS: Record<SurfaceLevel, string> = {
  base: 'glass-base rounded-[24px]',
  foreground: 'glass-foreground rounded-[24px]',
  micro: 'glass-micro rounded-[16px]',
};

export function GlassSurface({ children, level = 'base', className = '', ...rest }: GlassSurfaceProps) {
  return (
    <div className={`${LEVEL_CLASS[level]} ${className}`} {...rest}>
      {children}
    </div>
  );
}
