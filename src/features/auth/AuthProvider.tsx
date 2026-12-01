import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { queryClient } from '@/lib/queryClient';
import { refreshSession, session } from '@/lib/apiClient';
import type { AuthResponseDto, CurrentUserDto, LoginInput, RegisterInput } from '@/shared';
import { authApi } from './authApi';

type Status = 'loading' | 'authenticated' | 'anonymous';

interface AuthContextValue {
  status: Status;
  user: CurrentUserDto | null;
  login: (input: LoginInput) => Promise<CurrentUserDto>;
  register: (input: RegisterInput) => Promise<CurrentUserDto>;
  logout: () => Promise<void>;
  /** Re-fetch the current user (e.g. after verifying email in another tab). */
  reloadUser: () => Promise<CurrentUserDto | null>;
  setUser: (user: CurrentUserDto) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [user, setUserState] = useState<CurrentUserDto | null>(null);

  // Any session change (login, refresh, failed refresh) flows through here.
  useEffect(
    () =>
      session.subscribe((s) => {
        setUserState(s?.user ?? null);
        setStatus(s ? 'authenticated' : 'anonymous');
      }),
    [],
  );

  // Restore the session from the httpOnly refresh cookie on first load.
  useEffect(() => {
    void refreshSession();
  }, []);

  const start = useCallback((res: AuthResponseDto) => {
    session.set(res);
    return res.user;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      login: async (input) => start(await authApi.login(input)),
      register: async (input) => start(await authApi.register(input)),
      logout: async () => {
        try {
          await authApi.logout();
        } finally {
          session.set(null);
          queryClient.clear();
        }
      },
      reloadUser: async () => {
        try {
          const { user: fresh } = await authApi.me();
          setUserState(fresh);
          return fresh;
        } catch {
          return null;
        }
      },
      setUser: setUserState,
    }),
    [status, user, start],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

/** Mobile OTP verification is currently disabled, so a verified email is enough. */
export const isFullyVerified = (u: CurrentUserDto | null) => !!u && u.emailVerified;
