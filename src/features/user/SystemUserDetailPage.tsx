'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BookOpen,
  Calculator,
  ChartColumn,
  KeyRound,
  Link2,
  Percent,
  Save,
  Users,
  Wallet,
} from 'lucide-react';
import { Badge } from '../../shared/ui/Badge';
import { Button } from '../../shared/ui/Button';
import { Field, Input, Select } from '../../shared/ui/Field';
import { PageHeader } from '../../shared/ui/PageHeader';
import { useAuth } from '@/features/auth/AuthContext';
import { BrokerageRatesEditor } from './BrokerageRatesEditor';
import {
  emptyBrokerageRates,
  getSystemUser,
  updateSystemUser,
  type ChargeBy,
  type SegmentBrokerageRate,
  type SystemUserDetail,
} from './usersApi';

function mergeRates(existing?: SegmentBrokerageRate[]): SegmentBrokerageRate[] {
  const base = emptyBrokerageRates();
  if (!existing?.length) return base;
  const map = new Map(existing.map((r) => [r.segment.toUpperCase(), r]));
  return base.map((row) => {
    const hit = map.get(row.segment);
    const chargeBy = (hit?.chargeBy || 'LOT') as ChargeBy;
    return hit
      ? {
          segment: row.segment,
          chargeBy:
            chargeBy === 'QTY' || chargeBy === 'LOT' || chargeBy === 'FIXED' ? chargeBy : 'LOT',
          fixIntraday: Number(hit.fixIntraday) || 0,
          fixDelivery: Number(hit.fixDelivery) || 0,
          pctIntraday: Number(hit.pctIntraday) || 0,
          pctDelivery: Number(hit.pctDelivery) || 0,
          minPct: 0,
          minRate: 0,
          overnightInterestPct: Number(hit.overnightInterestPct) || 0,
        }
      : row;
  });
}

function StatCard({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="ui-card" style={{ padding: 14, margin: 0 }}>
      <div className="ui-muted" style={{ fontSize: 12 }}>
        {label}
      </div>
      <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{value}</div>
      {hint ? (
        <div className="ui-muted" style={{ fontSize: 12, marginTop: 4 }}>
          {hint}
        </div>
      ) : null}
    </div>
  );
}

export function SystemUserDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const userId = params?.id || '';
  const { isDemo } = useAuth();

  const [detail, setDetail] = useState<SystemUserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [segments, setSegments] = useState('ALL');
  const [clientLimit, setClientLimit] = useState('0');
  const [expiryDate, setExpiryDate] = useState('');
  const [brokerageRates, setBrokerageRates] = useState<SegmentBrokerageRate[]>(emptyBrokerageRates());

  async function load() {
    if (!userId || isDemo) {
      setLoading(false);
      if (isDemo) setError('Demo mode: login with Admin.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await getSystemUser(userId);
      const u = res.data;
      setDetail(u);
      setDisplayName(u.displayName || u.username);
      setSegments(u.segments || 'ALL');
      setClientLimit(String(u.clientLimit ?? 0));
      setExpiryDate(u.expiryDate || '');
      setBrokerageRates(mergeRates(u.brokerageRates));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load user');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, isDemo]);

  async function onSave(e?: FormEvent) {
    e?.preventDefault();
    if (isDemo || !userId) return;
    setSaving(true);
    setError('');
    setMsg('');
    try {
      const res = await updateSystemUser(userId, {
        displayName,
        password: password || undefined,
        segments,
        clientLimit: Number(clientLimit) || 0,
        expiryDate: expiryDate || null,
        brokerageRates,
      });
      setDetail(res.data);
      setPassword('');
      setMsg('Saved — brokerage and overnight interest updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="ui-page">
        <p className="ui-muted">Loading user…</p>
      </div>
    );
  }

  return (
    <div className="ui-page">
      <PageHeader
        icon={<Users size={20} />}
        title={detail ? `User · ${detail.username}` : 'User'}
        subtitle="Edit access, Angel link, and per-market brokerage / overnight interest"
        actions={
          <>
            <Button
              variant="secondary"
              icon={<ArrowLeft size={15} />}
              onClick={() => router.push('/user/system-users')}
            >
              Back
            </Button>
            <Button
              variant="primary"
              icon={<Save size={15} />}
              onClick={() => void onSave()}
              disabled={saving || isDemo}
            >
              {saving ? 'Saving…' : 'Save All'}
            </Button>
          </>
        }
      />

      {error ? (
        <p className="ui-muted" role="alert">
          {error}
        </p>
      ) : null}
      {msg ? <p className="ui-muted">{msg}</p> : null}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: 12,
          marginBottom: 16,
        }}
      >
        <StatCard
          label="Angel Client"
          value={detail?.angelClientCode || '—'}
          hint={detail?.hasAngelAccount ? 'Linked' : 'Not linked'}
        />
        <StatCard label="Client Limit / Balance Cap" value={detail?.clientLimit ?? 0} />
        <StatCard
          label={`Today's trades (${detail?.stats.tradeDate || '—'})`}
          value={detail?.stats.todayTradeCount ?? 0}
          hint={`Your brokerage ₹${detail?.stats.todayOurBrokerage ?? 0}`}
        />
        <StatCard
          label="Angel brokerage today"
          value={`₹${detail?.stats.todayAngelBrokerage ?? 0}`}
          hint={`Total Angel charges ₹${detail?.stats.todayAngelTotalCharges ?? 0}`}
        />
        <StatCard
          label="Latest overnight close"
          value={detail?.stats.latestCfCloseDate || '—'}
          hint={`Interest ₹${detail?.stats.latestCfInterest ?? 0} · Your CF brok ₹${detail?.stats.latestCfBrokerage ?? 0}`}
        />
      </div>

      <form onSubmit={(e) => void onSave(e)}>
        <section className="ui-card">
          <h2 className="ui-section-title">
            <Wallet size={16} style={{ marginRight: 8, verticalAlign: 'middle' }} />
            Access · limit
          </h2>
          <div className="ui-form-grid">
            <Field label="User Name">
              <Input value={detail?.username || ''} disabled />
            </Field>
            <Field label="Display Name">
              <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
            </Field>
            <Field label="New Password (optional)">
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Leave blank to keep"
              />
            </Field>
            <Field label="Segments">
              <Select value={segments} onChange={(e) => setSegments(e.target.value)}>
                <option value="ALL">ALL</option>
                <option value="NSECASH">NSECASH</option>
                <option value="BSECASH">BSECASH</option>
                <option value="NSEFUT">NSEFUT</option>
                <option value="NSEOPT">NSEOPT</option>
                <option value="BFO">BFO</option>
                <option value="MCXFUT">MCXFUT</option>
                <option value="MCXOPT">MCXOPT</option>
              </Select>
            </Field>
            <Field label="Client Limit / Balance Cap">
              <Input
                value={clientLimit}
                onChange={(e) => setClientLimit(e.target.value)}
                inputMode="numeric"
              />
            </Field>
            <Field label="Expiry Date">
              <Input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
              />
            </Field>
          </div>
        </section>

        <section className="ui-card" style={{ marginTop: 16 }}>
          <div className="angel-link-head">
            <h2 className="ui-section-title" style={{ margin: 0 }}>
              <KeyRound size={16} style={{ marginRight: 8, verticalAlign: 'middle' }} />
              Angel SmartAPI
            </h2>
            {detail?.angel ? (
              <Badge tone={detail.angel.hasAngelSession ? 'green' : 'red'}>
                {detail.angel.hasAngelSession ? 'Session linked' : 'Session missing'}
              </Badge>
            ) : (
              <Badge tone="red">Not linked</Badge>
            )}
          </div>

          {detail?.angel ? (
            <>
              <div className="angel-link-grid">
                <div className="angel-link-item">
                  <span className="angel-link-label">Client code</span>
                  <span className="angel-link-value">{detail.angel.clientCode || '—'}</span>
                </div>
                <div className="angel-link-item">
                  <span className="angel-link-label">Account code</span>
                  <span className="angel-link-value">{detail.angel.accountCode || '—'}</span>
                </div>
                <div className="angel-link-item">
                  <span className="angel-link-label">Last sync</span>
                  <span className="angel-link-value">
                    {detail.angel.lastSyncAt
                      ? new Date(detail.angel.lastSyncAt).toLocaleString()
                      : 'Never'}
                  </span>
                </div>
                <div className="angel-link-item">
                  <span className="angel-link-label">Sync status</span>
                  <span className="angel-link-value">
                    <Badge
                      tone={
                        detail.angel.lastSyncStatus === 'ok'
                          ? 'green'
                          : detail.angel.lastSyncStatus === 'error'
                            ? 'red'
                            : 'blue'
                      }
                    >
                      {detail.angel.lastSyncStatus || 'idle'}
                    </Badge>
                    <span style={{ marginLeft: 8 }}>
                      {detail.angel.lastTradeCount} trades
                    </span>
                  </span>
                </div>
              </div>
              {detail.angel.lastSyncError ? (
                <p className="angel-link-error" role="alert">
                  {detail.angel.lastSyncError}
                </p>
              ) : null}
            </>
          ) : (
            <p className="ui-muted" style={{ marginTop: 12 }}>
              No Angel account linked to this user yet.
            </p>
          )}

          <div className="angel-link-actions">
            <Link href="/trade-book">
              <Button variant="secondary" icon={<BookOpen size={15} />}>
                Trade Book
              </Button>
            </Link>
            <Link href="/positions">
              <Button variant="secondary" icon={<ChartColumn size={15} />}>
                Positions
              </Button>
            </Link>
            <Link href="/finance/interest">
              <Button variant="secondary" icon={<Calculator size={15} />}>
                CF / Interest
              </Button>
            </Link>
            <Link href="/settings/angel-accounts">
              <Button variant="secondary" icon={<Link2 size={15} />}>
                Angel Accounts
              </Button>
            </Link>
          </div>
        </section>

        <section className="ui-card" style={{ marginTop: 16 }}>
          <h2 className="ui-section-title">
            <Percent size={16} style={{ marginRight: 8, verticalAlign: 'middle' }} />
            Your brokerage rates by market
          </h2>
          <p className="ui-muted" style={{ marginTop: 0, marginBottom: 12 }}>
            Per market: brokerage charge type + overnight interest % on position value.
          </p>
          <BrokerageRatesEditor rates={brokerageRates} onChange={setBrokerageRates} />
        </section>
      </form>
    </div>
  );
}
