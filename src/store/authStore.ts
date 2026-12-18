import { create } from 'zustand';
import {
  fetchCurrentUser,
  getStoredToken,
  loginUser,
  setStoredToken,
  type AuthUser,
} from '../lib/apiClient';

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  authModalOpen: boolean;
  loading: boolean;
  error: string | null;
  setAuthModalOpen: (open: boolean) => void;
  clearError: () => void;
  hydrateSession: () => Promise<void>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: getStoredToken(),
  authModalOpen: false,
  loading: false,
  error: null,

  setAuthModalOpen: (authModalOpen) =>
    set((s) => ({ authModalOpen, error: authModalOpen ? s.error : null })),

  clearError: () => set({ error: null }),

  hydrateSession: async () => {
    const token = getStoredToken();
    if (!token) return;
    const user = await fetchCurrentUser();
    if (user) {
      set({ user, token });
    } else {
      setStoredToken(null);
      set({ user: null, token: null });
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const { token, user } = await loginUser(email, password);
      setStoredToken(token);
      set({ token, user, loading: false, error: null, authModalOpen: false });
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to sign in';
      set({ loading: false, error: message });
      return false;
    }
  },

  logout: () => {
    setStoredToken(null);
    set({ user: null, token: null, error: null, authModalOpen: false });
  },
}));