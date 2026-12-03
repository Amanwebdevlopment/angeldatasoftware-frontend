'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, RefreshCw, Users } from 'lucide-react';
import { Badge } from '../../shared/ui/Badge';
import { Button } from '../../shared/ui/Button';
import { DataTable } from '../../shared/ui/DataTable';
import { PageHeader } from '../../shared/ui/PageHeader';
import { useAuth } from '@/features/auth/AuthContext';
import { listSystemUsers, type SystemUserRow } from './usersApi';

export function SystemUsersPage() {
  const { isDemo } = useAuth();
  const [rows, setRows] = useState<SystemUserRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (isDemo) {
      setRows([]);
      setError('Demo mode: login with Admin to see real system users.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await listSystemUsers();
      setRows(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users');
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
        icon={<Users size={20} />}
        title="System User"
        subtitle="Operators with Angel credentials + segment brokerage"
        actions={
          <>
            <Button variant="secondary" icon={<RefreshCw size={15} />} onClick={() => void load()}>
              Refresh
            </Button>
            <Link href="/user/system-users/add">
              <Button variant="primary" icon={<Plus size={15} />}>
                Add User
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
        emptyText={loading ? 'Loading…' : 'No system users yet'}
        columns={[
          { key: 'username', header: 'User Name', render: (r) => r.username },
          { key: 'angel', header: 'Angel Client', render: (r) => r.angelClientCode || '-' },
          { key: 'seg', header: 'Segments', render: (r) => r.segments },
          {
            key: 'brok',
            header: 'Our Brok',
            render: (r) => (
              <Badge tone={(r.brokerageRates?.length || 0) > 0 ? 'green' : 'red'}>
                {(r.brokerageRates?.length || 0) > 0
                  ? `${r.brokerageRates.length} seg`
                  : 'Not set'}
              </Badge>
            ),
          },
          { key: 'limit', header: 'Client Limit', render: (r) => r.clientLimit },
          { key: 'expiry', header: 'Expiry Date', render: (r) => r.expiryDate || '-' },
          {
            key: 'angelLink',
            header: 'Angel',
            render: (r) => (
              <Badge tone={r.hasAngelAccount ? 'green' : 'red'}>
                {r.hasAngelAccount ? 'Linked' : 'Missing'}
              </Badge>
            ),
          },
          {
            key: 'view',
            header: 'View',
            render: (r) => (
              <Link href={`/user/system-users/${r.id}`}>
                <Button variant="ghost">View / Edit</Button>
              </Link>
            ),
          },
        ]}
      />
    </div>
  );
}
