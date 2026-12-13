import { Search } from 'lucide-react';
import { Sidebar } from '../components/navigation/Sidebar';
import { BottomFloatingDock } from '../components/navigation/BottomFloatingDock';
import { IconButton } from '../components/surfaces/IconButton';
import { ThemeToggle } from '../components/surfaces/ThemeToggle';
import { PulsePopover } from '../components/overlays/PulsePopover';
import { CommandPalette } from '../components/overlays/CommandPalette';
import { AppRoutes } from './routes';
import { useUiStore } from '../store/uiStore';

export function AppShell() {
  const openCommandFromElement = useUiStore((s) => s.openCommandFromElement);

  return (
    <div className="min-h-screen px-4 sm:px-6 py-5 pb-32 max-w-7xl mx-auto">
      <div className="studio-canvas" aria-hidden="true" />

      <div className="flex gap-6 items-start">
        <Sidebar />

        <div className="flex-1 min-w-0 space-y-5">
          <header className="flex items-center justify-end gap-2">
            <IconButton
              label="Quick Search (⌘K)"
              onClick={(e) => openCommandFromElement(e.currentTarget)}
            >
              <Search className="w-4 h-4" />
            </IconButton>
            <ThemeToggle />
            <PulsePopover />
          </header>

          <AppRoutes />
        </div>
      </div>

      <BottomFloatingDock />
      <CommandPalette />
    </div>
  );
}
