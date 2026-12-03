'use client';

import { useEffect, useState } from 'react';
import {
  BookOpen,
  CalendarRange,
  ChartColumn,
  Percent,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '../auth/AuthContext';
import { PageHeader } from '../../shared/ui/PageHeader';
import { apiRequest } from '@/shared/api/client';
import { listSystemUsers } from '@/features/user/usersApi';
import './dashboard.css';

function todayIso() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const shortcuts = [
  { to: '/master/brokerage', label: 'Brokerage', icon: Percent, meta: 'Rate setup' },
  { to: '/master/valan', label: 'Valan', icon: CalendarRange, meta: 'Settlement' },
  { to: '/trade-book', label: 'Trade Book', icon: BookOpen, meta: 'Angel fills' },
  { to: '/positions', label: 'Positions', icon: ChartColumn, meta: 'Open positions' },
  { to: '/user/system-users', label: 'System User', icon: Users, meta: 'Operators + Angel' },
];

export function DashboardPage() {
  const { user, isDemo } = useAuth();
  const [tradeCount, setTradeCount] = useState(0);
  const [userCount, setUserCount] = useState(0);

  useEffect(() => {
    if (isDemo || !user) return;
    const day = todayIso();
    void apiRequest<{ success: true; data: { items: unknown[]; total?: number } }>(
      `/trades?from=${day}&to=${day}&limit=500`,
    )
      .then((res) => {
        const items = res.data?.items || [];
        setTradeCount(typeof res.data?.total === 'number' ? res.data.total : items.length);
      })
      .catch(() => setTradeCount(0));

    void listSystemUsers()
      .then((res) => setUserCount(res.data.length))
      .catch(() => setUserCount(0));
  }, [isDemo, user]);

  return (
    <div className="ui-page">
      <PageHeader
        title={`Welcome, ${user?.displayName || 'User'}`}
        subtitle={`${user?.memberCode || ''} · ${user?.role || ''} · Back-office home`}
      />

      <section className="dash-stats">
        <article className="ui-card">
          <span>System Users</span>
          <strong>{userCount}</strong>
        </article>
        <article className="ui-card">
          <span>Today Trades</span>
          <strong>{tradeCount}</strong>
        </article>
        <article className="ui-card">
          <span>Open Positions</span>
          <strong>0</strong>
        </article>
        <article className="ui-card">
          <span>Admin</span>
          <strong>{user?.isAdmin ? 'Yes' : 'No'}</strong>
        </article>
      </section>

      <section className="ui-card">
        <h2 className="ui-section-title">Quick Modules</h2>
        <div className="dash-shortcuts">
          {shortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.to} href={item.to} className="dash-shortcut">
                <Icon size={18} />
                <div>
                  <strong>{item.label}</strong>
                  <small>{item.meta}</small>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
