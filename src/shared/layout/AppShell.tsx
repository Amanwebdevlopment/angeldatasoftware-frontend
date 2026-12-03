'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, LogOut, Menu, UserRound, X } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthContext';
import { brandIcon as BrandIcon, isNavGroup, mainNav, userNav } from '../nav/menu';
import './AppShell.css';

function linkClass(pathname: string, path: string, base: string) {
  const active = pathname === path || pathname.startsWith(`${path}/`);
  return `${base} ${active ? 'active' : ''}`.trim();
}

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout, isDemo } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setOpenGroup(null);
    setUserMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!userMenuRef.current?.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  return (
    <div className="shell">
      <header className="shell-top">
        <div className="shell-left">
          <button
            type="button"
            className="shell-icon-btn mobile-only"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>

          <Link href="/dashboard" className="shell-brand">
            <span className="shell-brand-icon">
              <BrandIcon size={18} />
            </span>
            <span>
              <strong>Angel Client</strong>
              <small>Trade Software</small>
            </span>
          </Link>
        </div>

        <nav className={`shell-nav ${mobileOpen ? 'open' : ''}`}>
          {mainNav.map((entry) => {
            if (!isNavGroup(entry)) {
              const Icon = entry.icon;
              return (
                <Link
                  key={entry.path}
                  href={entry.path}
                  className={linkClass(pathname, entry.path, 'shell-link')}
                >
                  <Icon size={15} />
                  {entry.label}
                </Link>
              );
            }

            const GroupIcon = entry.icon;
            const open = openGroup === entry.label;
            const childActive = entry.children.some((c) => pathname.startsWith(c.path));

            return (
              <div key={entry.label} className={`shell-dropdown ${open ? 'open' : ''}`}>
                <button
                  type="button"
                  className={`shell-link ${childActive ? 'active' : ''}`}
                  onClick={() => setOpenGroup(open ? null : entry.label)}
                >
                  <GroupIcon size={15} />
                  {entry.label}
                  <ChevronDown size={14} />
                </button>
                <div className="shell-dropdown-menu">
                  {entry.children.map((child) => {
                    const ChildIcon = child.icon;
                    return (
                      <Link
                        key={child.path}
                        href={child.path}
                        className={linkClass(pathname, child.path, 'shell-drop-item')}
                      >
                        <ChildIcon size={15} />
                        {child.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="shell-right" ref={userMenuRef}>
          {isDemo ? <span className="shell-demo-badge">Demo UI</span> : null}
          <button
            type="button"
            className="shell-user-btn"
            onClick={() => setUserMenuOpen((v) => !v)}
          >
            <UserRound size={16} />
            <span>{user?.displayName || 'User'}</span>
            <ChevronDown size={14} />
          </button>
          {userMenuOpen ? (
            <div className="shell-user-menu">
              {userNav.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.path}
                    type="button"
                    className="shell-drop-item"
                    onClick={() => router.push(item.path)}
                  >
                    <Icon size={15} />
                    {item.label}
                  </button>
                );
              })}
              <button
                type="button"
                className="shell-drop-item danger"
                onClick={() => {
                  void logout().then(() => router.replace('/login'));
                }}
              >
                <LogOut size={15} />
                Log Out
              </button>
            </div>
          ) : null}
        </div>
      </header>

      <main className="shell-main">{children}</main>
    </div>
  );
}
