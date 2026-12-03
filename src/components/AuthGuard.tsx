'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/AuthContext';

export function AuthGuard({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [loading, user, router, pathname]);

  if (loading) {
    return <div className="dash-loading">Loading…</div>;
  }

  if (!user) {
    return <div className="dash-loading">Redirecting…</div>;
  }

  return <>{children}</>;
}
