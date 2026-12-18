import { AnimatePresence, motion } from 'motion/react';
import { Route, Routes, useLocation } from 'react-router';
import { HeroPanel } from '../components/dashboard/HeroPanel';
import { QuickAccess } from '../components/dashboard/QuickAccess';
import { RecentActivity } from '../components/dashboard/RecentActivity';
import { DailyGridWorkspace } from '../features/grid/DailyGridWorkspace';
import { CalcGymWorkspace } from '../features/calc/CalcGymWorkspace';
import { ShortcutsWorkspace } from '../features/shortcuts/ShortcutsWorkspace';
import { CurrentAffairsWorkspace } from '../features/news/CurrentAffairsWorkspace';
import { GlassSurface } from '../components/surfaces/GlassSurface';
import { useUiStore } from '../store/uiStore';
import { pageTransition } from '../animations/transitions';

function DashboardHome() {
  return (
    <div className="space-y-6">
      <HeroPanel />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <QuickAccess />
        <RecentActivity />
      </div>
    </div>
  );
}

function SettingsPage() {
  const highContrast = useUiStore((s) => s.highContrast);
  const toggleHighContrast = useUiStore((s) => s.toggleHighContrast);
  const examTrack = useUiStore((s) => s.examTrack);
  const cycleExamTrack = useUiStore((s) => s.cycleExamTrack);

  return (
    <div className="max-w-xl space-y-5">
      <h1 className="serif-editorial text-4xl font-normal">Studio Preferences</h1>
      <GlassSurface level="base" className="p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-bold">High-Contrast Solid Surfaces</div>
            <div className="text-xs text-[var(--ink-secondary)]">Replaces frosted blur with opaque high-contrast cards.</div>
          </div>
          <button type="button" onClick={toggleHighContrast} className="px-4 py-2 rounded-full text-xs font-semibold glass-micro">
            {highContrast ? 'Enabled' : 'Off'}
          </button>
        </div>
        <div className="flex items-center justify-between gap-4 pt-3 border-t border-[var(--glass-border)]">
          <div>
            <div className="text-sm font-bold">Exam Priority Track</div>
            <div className="text-xs text-[var(--ink-secondary)]">Active: {examTrack}</div>
          </div>
          <button type="button" onClick={cycleExamTrack} className="px-4 py-2 rounded-full text-xs font-semibold glass-micro">
            Switch Track
          </button>
        </div>
      </GlassSurface>
    </div>
  );
}

export function AppRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.main key={location.pathname} {...pageTransition}>
        <Routes location={location}>
          <Route path="/" element={<DashboardHome />} />
          <Route path="/grid" element={<DailyGridWorkspace />} />
          <Route path="/calc" element={<CalcGymWorkspace />} />
          <Route path="/shortcuts" element={<ShortcutsWorkspace />} />
          <Route path="/news" element={<CurrentAffairsWorkspace />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </motion.main>
    </AnimatePresence>
  );
}