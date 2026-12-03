import type { AuthUser } from './authApi';

const USER_KEY = 'authUser';
const ACCESS_KEY = 'accessToken';
const REFRESH_KEY = 'refreshToken';
const DEMO_KEY = 'demoMode';

function canUseStorage() {
  return typeof window !== 'undefined';
}

export function saveSession(user: AuthUser, accessToken: string, refreshToken: string, demo = false) {
  if (!canUseStorage()) return;
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  localStorage.setItem(ACCESS_KEY, accessToken);
  localStorage.setItem(REFRESH_KEY, refreshToken);
  localStorage.setItem(DEMO_KEY, demo ? '1' : '0');
}

export function clearSession() {
  if (!canUseStorage()) return;
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(DEMO_KEY);
}

export function getStoredUser(): AuthUser | null {
  if (!canUseStorage()) return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function getAccessToken() {
  if (!canUseStorage()) return null;
  return localStorage.getItem(ACCESS_KEY);
}

export function isDemoMode() {
  if (!canUseStorage()) return false;
  return localStorage.getItem(DEMO_KEY) === '1';
}
