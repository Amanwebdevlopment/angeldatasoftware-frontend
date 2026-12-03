'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  fetchMe,
  login as loginRequest,
  logout as logoutRequest,
  type AuthUser,
} from './authApi';
import {
  clearSession,
  getAccessToken,
  getStoredUser,
  isDemoMode,
  saveSession,
} from './authStorage';
import { isDemoToken } from './demoUser';

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  isDemo: boolean;
  login: (input: {
    memberCode: string;
    username: string;
    password: string;
    totp?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getAccessToken();
    const stored = getStoredUser();

    if (!token) {
      setUser(null);
      setIsDemo(false);
      setLoading(false);
      return;
    }

    if (isDemoToken(token) || isDemoMode()) {
      // Demo UI removed — drop any leftover demo session.
      clearSession();
      setUser(null);
      setIsDemo(false);
      setLoading(false);
      return;
    }

    if (stored) {
      setUser(stored);
    }

    fetchMe()
      .then((res) => {
        setUser(res.data.user);
        setIsDemo(false);
        localStorage.setItem('authUser', JSON.stringify(res.data.user));
      })
      .catch(() => {
        // Invalid/expired session — do not force demo mode.
        clearSession();
        setUser(null);
        setIsDemo(false);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(
    async (input: {
      memberCode: string;
      username: string;
      password: string;
      totp?: string;
    }) => {
      const res = await loginRequest(input);
      saveSession(res.data.user, res.data.accessToken, res.data.refreshToken, false);
      setIsDemo(false);
      setUser(res.data.user);
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      const token = getAccessToken();
      if (token && !isDemoToken(token)) {
        await logoutRequest();
      }
    } catch {
      // ignore
    } finally {
      clearSession();
      setIsDemo(false);
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({ user, loading, isDemo, login, logout }),
    [user, loading, isDemo, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
