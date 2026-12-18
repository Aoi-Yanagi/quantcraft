import { useState, type FormEvent } from 'react';
import { Dialog } from 'radix-ui';
import { AnimatePresence, motion } from 'motion/react';
import { LogOut, ShieldCheck, X } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { SPRINGS } from '../../animations/springs';

export function AuthModal() {
  const open = useAuthStore((s) => s.authModalOpen);
  const setOpen = useAuthStore((s) => s.setAuthModalOpen);
  const user = useAuthStore((s) => s.user);
  const loading = useAuthStore((s) => s.loading);
  const error = useAuthStore((s) => s.error);
  const clearError = useAuthStore((s) => s.clearError);
  const login = useAuthStore((s) => s.login);
  const logout = useAuthStore((s) => s.logout);
  const reduced = useReducedMotion();

  const [email, setEmail] = useState('admin@quantcraft.app');
  const [password, setPassword] = useState('');

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setPassword('');
      clearError();
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const ok = await login(email, password);
    if (ok) setPassword('');
  };

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduced ? 0.1 : 0.2 }}
                className="fixed inset-0 z-50"
                style={{ backgroundColor: 'var(--scrim-fill)' }}
              />
            </Dialog.Overlay>

            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
              <Dialog.Content asChild forceMount>
                <motion.div
                  initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12 }}
                  animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
                  transition={reduced ? { duration: 0.12 } : SPRINGS.standardUI}
                  style={{ borderRadius: 24 }}
                  className="pointer-events-auto w-full max-w-md glass-foreground p-6 relative space-y-5"
                >
                  <Dialog.Close
                    aria-label="Close account modal"
                    className="absolute top-4 right-4 w-9 h-9 rounded-full glass-micro flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </Dialog.Close>

                  {user ? (
                    <div className="space-y-4">
                      <div>
                        <span
                          className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full"
                          style={{
                            backgroundColor: 'var(--active-pill)',
                            color: 'var(--accent-primary)',
                          }}
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          {user.role} account
                        </span>
                        <Dialog.Title className="serif-editorial text-3xl font-normal mt-2">
                          {user.displayName}
                        </Dialog.Title>
                        <Dialog.Description className="text-xs text-[var(--ink-secondary)] mt-0.5">
                          {user.email}
                        </Dialog.Description>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="rounded-2xl bg-[var(--glass-well)] p-3">
                          <div className="text-[11px] text-[var(--ink-secondary)]">Exam Track</div>
                          <div className="text-sm font-semibold mt-0.5">{user.examTrack}</div>
                        </div>
                        <div className="rounded-2xl bg-[var(--glass-well)] p-3">
                          <div className="text-[11px] text-[var(--ink-secondary)]">Streak</div>
                          <div className="text-sm font-semibold tabular-nums-strict mt-0.5">
                            {user.streakDays} days
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={logout}
                        className="w-full py-2.5 rounded-full text-xs font-semibold glass-micro inline-flex items-center justify-center gap-2 cursor-pointer"
                        style={{ color: 'var(--accent-danger)' }}
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign Out
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--ink-secondary)]">
                          Administrator Access
                        </span>
                        <Dialog.Title className="serif-editorial text-3xl font-normal mt-1">
                          Sign in to QuantCraft
                        </Dialog.Title>
                        <Dialog.Description className="text-xs text-[var(--ink-secondary)] mt-1">
                          Sync your RBI shortcuts, drill streaks, and Current Affairs bullets.
                        </Dialog.Description>
                      </div>

                      <div className="space-y-3">
                        <label className="block space-y-1">
                          <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                            Admin Email
                          </span>
                          <input
                            type="email"
                            required
                            autoComplete="email"
                            value={email}
                            onChange={(e) => {
                              if (error) clearError();
                              setEmail(e.target.value);
                            }}
                            className="w-full px-4 py-2.5 rounded-2xl glass-micro text-sm focus:outline-none"
                          />
                        </label>

                        <label className="block space-y-1">
                          <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                            Password
                          </span>
                          <input
                            type="password"
                            required
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => {
                              if (error) clearError();
                              setPassword(e.target.value);
                            }}
                            placeholder="Enter admin password"
                            className="w-full px-4 py-2.5 rounded-2xl glass-micro text-sm focus:outline-none"
                          />
                        </label>
                      </div>

                      {error && (
                        <div
                          className="text-xs font-medium px-3 py-2 rounded-xl bg-[var(--glass-well)]"
                          style={{ color: 'var(--accent-danger)' }}
                        >
                          {error}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2.5 rounded-full text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                        style={{ background: 'linear-gradient(135deg, #4B5EE8, #7C6BF0)' }}
                      >
                        {loading ? 'Signing in…' : 'Sign In as Administrator'}
                      </button>
                    </form>
                  )}
                </motion.div>
              </Dialog.Content>
            </div>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}