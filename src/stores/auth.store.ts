import { create } from 'zustand';

export interface AuthUser {
  id: number;
  name: string;
  email_address: string;
}

interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  setUser: (user: AuthUser) => void;
  clearUser: () => void;
  restoreSession: () => Promise<void>;
  logout: () => Promise<boolean>;
}

const configuredApiUrl = import.meta.env.VITE_API_URL as string | undefined;
const browserHost = window.location.hostname;
const defaultApiUrl =
  browserHost === '127.0.0.1'
    ? 'http://127.0.0.1:3000'
    : 'http://localhost:3000';

export const API_BASE_URL = (configuredApiUrl ?? defaultApiUrl).replace(
  /\/$/,
  '',
);

export const useAuthStore = create<AuthState>()(set => ({
  user: null,
  isLoading: true,

  setUser: user => set({ user }),

  clearUser: () => set({ user: null }),

  restoreSession: async () => {
    set({ isLoading: true });

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/me`, {
        credentials: 'include',
      });

      if (!response.ok) {
        set({ user: null, isLoading: false });
        return;
      }

      const payload = (await response.json()) as { data: AuthUser };
      set({ user: payload.data, isLoading: false });
    } catch {
      set({ user: null, isLoading: false });
    }
  },

  logout: async () => {
    try {
      const csrfResponse = await fetch(`${API_BASE_URL}/api/v1/csrf`, {
        credentials: 'include',
      });

      if (!csrfResponse.ok) {
        set({ user: null });
        return false;
      }

      const csrfPayload = (await csrfResponse.json()) as { csrf_token: string };
      const response = await fetch(`${API_BASE_URL}/api/v1/session`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'X-CSRF-Token': csrfPayload.csrf_token,
        },
      });

      set({ user: null });
      return response.ok;
    } catch {
      set({ user: null });
      return false;
    }
  },
}));
