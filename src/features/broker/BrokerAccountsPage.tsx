'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { KeyRound, RefreshCw, Trash2, Users } from 'lucide-react';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { DataTable } from '@/shared/ui/DataTable';
import { PageHeader } from '@/shared/ui/PageHeader';
import { useAuth } from '@/features/auth/AuthContext';
import {
  deleteBrokerAccount,
  getAngelLoginUrl,
  listBrokerAccounts,
  syncAngelTrades,
  type BrokerAccountRow,
} from './brokerAccountsApi';

export function BrokerAccountsPage() {
  const { isDemo } = useAuth();
  const searchParams = useSearchParams();
  const [rows, setRows] = useState<BrokerAccountRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (isDemo) {
      setRows([]);
      setError('Demo mode: login with Admin to view linked Angel accounts.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await listBrokerAccounts();
      setRows(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load accounts');
    } finally {
      setLoading(false);
    }
  }, [isDemo]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const angel = searchParams.get('angel');
    if (angel === 'connected') {
      setMessage('Angel session linked. Tokens saved encrypted in MongoDB.');
    } else if (angel === 'error') {
      setError(`Angel login failed: ${searchParams.get('reason') || 'unknown'}`);
    }
  }, [searchParams]);

  async function onDelete(id: string) {
    if (!confirm('Delete this linked Angel account?')) return;
    try {
      await deleteBrokerAccount(id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    }
  }

  async function onSyncOne(id: string) {
    setMessage('');
    setError('');
    try {
      const res = await syncAngelTrades(id);
      const r = res.data.results[0];
      setMessage(
        r?.ok
          ? `${r.clientCode}: ${r.tradeCount} trades synced`
          : `${r?.clientCode}: ${r?.error || 'failed'}`,
      );
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sync failed');
    }
  }

  async function onConnectAngel(id: string) {
    setMessage('');
    setError('');
    try {
      const res = await getAngelLoginUrl(id);
      window.location.href = res.data.loginUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start Angel login');
    }
  }

  return (
    <div className="ui-page">
      <PageHeader
        icon={<KeyRound size={20} />}
        title="Linked Angel Accounts"
        subtitle="These come from System Users — Admin does not add Angel credentials here"
        actions={
          <>
            <Button variant="secondary" icon={<RefreshCw size={15} />} onClick={() => void load()}>
              Refresh
            </Button>
            <Link href="/user/system-users/add">
              <Button variant="primary" icon={<Users size={15} />}>
                Add via System User
              </Button>
            </Link>
          </>
        }
      />

      <section className="ui-card">
        <p className="ui-muted">
          To add a new Angel client / operator, use{' '}
          <Link href="/user/system-users/add">Settings → System User → Add User</Link>. Login
          credentials plus Angel Client Code, API Key, PIN, and TOTP are saved there.
        </p>
        {message ? <p className="ui-muted">{message}</p> : null}
        {error ? (
          <p className="ui-muted" role="alert">
            {error}
          </p>
        ) : null}
      </section>

      <DataTable
        rows={rows}
        emptyText={loading ? 'Loading…' : 'No linked Angel accounts yet — add a System User first'}
        columns={[
          { key: 'label', header: 'Label', render: (r) => r.label || r.clientCode },
          { key: 'code', header: 'Client Code', render: (r) => r.clientCode },
          { key: 'account', header: 'Account', render: (r) => r.accountCode },
          {
            key: 'session',
            header: 'Session',
            render: (r) => (
              <Badge tone={r.hasAngelSession ? 'green' : 'blue'}>
                {r.hasAngelSession ? 'linked' : 'not linked'}
              </Badge>
            ),
          },
          {
            key: 'status',
            header: 'Sync',
            render: (r) => (
              <Badge
                tone={
                  r.lastSyncStatus === 'ok' ? 'green' : r.lastSyncStatus === 'error' ? 'red' : 'blue'
                }
              >
                {r.lastSyncStatus}
              </Badge>
            ),
          },
          {
            key: 'last',
            header: 'Last Sync',
            render: (r) => (r.lastSyncAt ? new Date(r.lastSyncAt).toLocaleString() : '-'),
          },
          { key: 'trades', header: 'Last Trades', render: (r) => r.lastTradeCount },
          {
            key: 'err',
            header: 'Error',
            render: (r) => r.lastSyncError || '-',
          },
          {
            key: 'actions',
            header: 'Actions',
            render: (r) => (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Button
                  variant="ghost"
                  onClick={() => void onConnectAngel(r.id)}
                  disabled={isDemo}
                >
                  Connect
                </Button>
                <Button variant="ghost" onClick={() => void onSyncOne(r.id)}>
                  Sync
                </Button>
                <Button
                  variant="ghost"
                  icon={<Trash2 size={14} />}
                  onClick={() => void onDelete(r.id)}
                >
                  Delete
                </Button>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
