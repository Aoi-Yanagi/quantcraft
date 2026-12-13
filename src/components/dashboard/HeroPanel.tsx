import { lazy, Suspense } from 'react';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router';
import { GlassSurface } from '../surfaces/GlassSurface';
import { useUiStore } from '../../store/uiStore';
import { SPRINGS } from '../../animations/springs';

const FloatingOrb = lazy(() => import('../graphics/FloatingOrb'));

export function HeroPanel() {
  const drillsSolved = useUiStore((s) => s.drillsSolved);
  const navigate = useNavigate();

  return (
    <GlassSurface level="base" className="p-7 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-8">
      <div className="space-y-4 max-w-xl text-center md:text-left">
        <h1 className="serif-editorial text-5xl sm:text-6xl font-normal leading-[1.02]">
          Calculate. Master. Crack RBI.
        </h1>
        <p className="text-sm sm:text-base text-[var(--ink-secondary)] leading-relaxed">
          Your quantitative aptitude workspace, reimagined with tactile 4×4 speed drills, rapid root gyms, and RBI-first exam shortcuts.
        </p>
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-1">
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            transition={SPRINGS.quickControl}
            onClick={() => navigate('/shortcuts')}
            className="glass-micro px-6 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2"
          >
            <span>Explore Shortcuts</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            transition={SPRINGS.quickControl}
            onClick={() => navigate('/grid')}
            className="px-5 py-2.5 rounded-full text-sm font-semibold bg-[var(--glass-well)] text-[var(--ink-secondary)]"
          >
            Daily 4×4 Matrix
          </motion.button>
        </div>
      </div>

      <Suspense fallback={<div className="w-44 h-44 rounded-full glass-micro animate-pulse" />}>
        <FloatingOrb metric={drillsSolved} label="Drills" onClick={() => navigate('/calc')} />
      </Suspense>
    </GlassSurface>
  );
}
