'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  Building2,
  ChartColumn,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  LogIn,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth } from './AuthContext';
import './login.css';

export function LoginPage() {
  const { user, loading, login } = useAuth();
  const router = useRouter();
  const [memberCode, setMemberCode] = useState('Paras');
  const [username, setUsername] = useState('Admin');
  const [password, setPassword] = useState('');
  const [totp, setTotp] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace('/dashboard');
    }
  }, [loading, user, router]);

  if (!loading && user) {
    return <div className="dash-loading">Redirecting…</div>;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login({
        memberCode,
        username,
        password,
        totp: totp || undefined,
      });
      router.replace('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-shell">
      <div className="login-layout">
        <aside className="login-aside">
          <div className="login-aside-badge">
            <ChartColumn size={16} />
            Back Office
          </div>
          <h1>Angel Client Trade Software</h1>
          <p>
            Manage accounts, trades, positions, billing and finance reports from one clean workspace.
          </p>
          <ul>
            <li>Member-wise secure login</li>
            <li>Trade book & position tracking</li>
            <li>Billing, ledger and reports</li>
          </ul>
        </aside>

        <main className="login-card">
          <header className="login-header">
            <div className="login-logo" aria-hidden="true">
              <Building2 size={22} strokeWidth={2} />
            </div>
            <div>
              <h2>Sign in</h2>
              <p>Enter your member credentials to continue</p>
            </div>
          </header>

          <form className="login-form" onSubmit={onSubmit} noValidate>
            <label className="field">
              <span>Member Id</span>
              <div className="input-wrap">
                <Building2 size={16} />
                <input
                  value={memberCode}
                  onChange={(e) => setMemberCode(e.target.value)}
                  placeholder="Enter member id"
                  autoComplete="organization"
                  required
                />
              </div>
            </label>

            <label className="field">
              <span>User Name</span>
              <div className="input-wrap">
                <User size={16} />
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter user name"
                  autoComplete="username"
                  required
                />
              </div>
            </label>

            <label className="field">
              <span>Password</span>
              <div className="input-wrap">
                <Lock size={16} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="eye-btn"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            <label className="field">
              <span>2FA - TOTP</span>
              <div className="input-wrap">
                <KeyRound size={16} />
                <input
                  value={totp}
                  onChange={(e) => setTotp(e.target.value)}
                  placeholder="Optional 6-digit code"
                  autoComplete="one-time-code"
                  inputMode="numeric"
                />
              </div>
            </label>

            {error ? (
              <p className="login-error" role="alert">
                <ShieldCheck size={15} />
                {error}
              </p>
            ) : null}

            <button type="submit" disabled={submitting || loading}>
              {submitting ? <Loader2 size={16} className="spin" /> : <LogIn size={16} />}
              {submitting ? 'Signing in…' : 'Login'}
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}
