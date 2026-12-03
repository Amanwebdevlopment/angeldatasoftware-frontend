'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Percent, Plus, RefreshCw } from 'lucide-react';
import { Button } from '../../shared/ui/Button';
import { DataTable } from '../../shared/ui/DataTable';
import { PageHeader } from '../../shared/ui/PageHeader';
import { useAuth } from '@/features/auth/AuthContext';
import { listUserBrokerage, type BrokerageListRow } from '@/features/user/usersApi';

export function BrokeragePage() {
  const { isDemo } = useAuth();
  const [rows, setRows] = useState<BrokerageListRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (isDemo) {
      setRows([]);
      setError('Demo mode: login with Admin to see user brokerage.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await listUserBrokerage();
      setRows(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load brokerage');
    } finally {
      setLoading(false);
    }
  }, [isDemo]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="ui-page">
      <PageHeader
        icon={<Percent size={20} />}
        title="Brokerage"
        subtitle="Our segment-wise rates set on each system user"
        actions={
          <>
            <Button variant="secondary" icon={<RefreshCw size={15} />} onClick={() => void load()}>
              Refresh
            </Button>
            <Link href="/user/system-users/add">
              <Button variant="primary" icon={<Plus size={15} />}>
                Add on User
              </Button>
            </Link>
          </>
        }
      />

      {error ? (
        <p className="ui-muted" role="alert">
          {error}
        </p>
      ) : null}

      <DataTable
        rows={rows}
        emptyText={
          loading
            ? 'Loading…'
            : 'No brokerage set yet — add rates while creating / editing a system user'
        }
        columns={[
          { key: 'user', header: 'User', render: (r) => r.username },
          { key: 'angel', header: 'Angel Client', render: (r) => r.angelClientCode || '-' },
          { key: 'segment', header: 'Segment', render: (r) => r.segment },
          {
            key: 'chargeBy',
            header: 'Charge by',
            render: (r) => r.chargeBy || 'TURNOVER',
          },
          {
            key: 'fix',
            header: 'Rate (I/D)',
            render: (r) => `${r.fixIntraday} / ${r.fixDelivery}`,
          },
          {
            key: 'view',
            header: 'View',
            render: (r) => (
              <Link href={`/user/system-users/${r.userId}`}>
                <Button variant="ghost">Edit</Button>
              </Link>
            ),
          },
        ]}
      />
    </div>
  );
}
