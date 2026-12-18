import { useEffect } from 'react';
import { Search, ShieldCheck, User } from 'lucide-react';
import { Sidebar } from '../components/navigation/Sidebar';
import { BottomFloatingDock } from '../components/navigation/BottomFloatingDock';
import { NewsStackRail } from '../components/news/NewsStackRail';
import { IconButton } from '../components/surfaces/IconButton';
import { ThemeToggle } from '../components/surfaces/ThemeToggle';
import { PulsePopover } from '../components/overlays/PulsePopover';
import { CommandPalette } from '../components/overlays/CommandPalette';
import { AuthModal } from '../components/overlays/AuthModal';
import { AppRoutes } from './routes';
import { useUiStore } from '../store/uiStore';
import { useAuthStore } from '../store/authStore';

export function AppShell() {
  const openCommandFromElement = useUiStore((s) => s.openCommandFromElement);
  const user = useAuthStore((s) => s.user);
  const setAuthModalOpen = useAuthStore((s) => s.setAuthModalOpen);
  const hydrateSession = useAuthStore((s) => s.hydrateSession);

  useEffect(() => {
    void hydrateSession();
  }, [hydrateSession]);

  return (
    <div className="min-h-screen px-4 sm:px-6 py-5 pb-32 max-w-[1480px] mx-auto">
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
            <IconButton
              label={user ? `${user.displayName} (${user.role})` : 'Administrator Sign In'}
              onClick={() => setAuthModalOpen(true)}
              className="relative"
            >
              {user ? (
                <>
                  <ShieldCheck className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                  <span
                    className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: 'var(--accent-success)' }}
                  />
                </>
              ) : (
                <User className="w-4 h-4" />
              )}
            </IconButton>
          </header>

          <AppRoutes />
        </div>

        <NewsStackRail />
      </div>

      <BottomFloatingDock />
      <CommandPalette />
      <AuthModal />
    </div>
  );
}