// ===== SnookBook Auth Store =====

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserRole } from '@/lib/types';

interface AuthState {
  isLoggedIn: boolean;
  orgId: string | null;
  staffId: string | null;
  staffName: string | null;
  role: UserRole | null;
  loginTime: string | null;

  // Actions
  setOrgId: (orgId: string) => void;
  login: (staffId: string, staffName: string, role: UserRole) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isLoggedIn: false,
      orgId: null,
      staffId: null,
      staffName: null,
      role: null,
      loginTime: null,

      setOrgId: (orgId) => set({ orgId }),

      login: (staffId, staffName, role) =>
        set({
          isLoggedIn: true,
          staffId,
          staffName,
          role,
          loginTime: new Date().toISOString(),
        }),

      logout: () =>
        set({
          isLoggedIn: false,
          staffId: null,
          staffName: null,
          role: null,
          loginTime: null,
        }),
    }),
    {
      name: 'snookbook-auth',
    }
  )
);
