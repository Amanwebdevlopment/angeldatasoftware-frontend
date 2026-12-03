'use client';

import { useCallback, useEffect, useState } from 'react';
import { Briefcase, Download, Eye } from 'lucide-react';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { DataTable } from '@/shared/ui/DataTable';
import { Field, Select } from '@/shared/ui/Field';
import { PageHeader } from '@/shared/ui/PageHeader';
import { useAuth } from '@/features/auth/AuthContext';
import { listSystemUsers, type SystemUserRow } from '@/features/user/usersApi';
import { downloadCsv } from './reportUtils';

export function OpeningBalancePage() {
  const { isDemo } = useAuth();
  const [orderBy, setOrderBy] = useState<'Code' | 'Name'>('Code');
  const [rows, setRows] = useState<SystemUserRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    if (isDemo) {
      setError('Demo mode: login with Admin to view opening balances.');
      setRows([]);
      setLoaded(true);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await listSystemUsers();
      const list = [...res.data].sort((a, b) => {
        if (orderBy === 'Name') {
          return (a.displayName || a.username).localeCompare(b.displayName || b.username);
        }
        return (a.angelClientCode || a.username).localeCompare(b.angelClientCode || b.username);
      });
      setRows(list);
      setLoaded(true);
    } catch (err) {
      setRows([]);
      setError(err instanceof Error ? err.message : 'Failed to load opening balances');
      setLoaded(true);
    } finally {
      setLoading(false);
    }
  }, [isDemo, orderBy]);

  useEffect(() => {
    void load();
  }, [load]);

  function onExport() {
    downloadCsv(
      `opening-balance.csv`,
      [
        'username',
        'displayName',
        'angelClientCode',
        'segments',
        'clientLimit',
        'expiryDate',
        'angelLinked',
      ],
      rows.map((r) => [
        r.username,
        r.displayName,
        r.angelClientCode,
        r.segments,
        r.clientLimit,
        r.expiryDate || '',
        r.hasAngelAccount ? 'yes' : 'no',
      ]),
    );
  }

  const totalLimit = rows.reduce((s, r) => s + (Number(r.clientLimit) || 0), 0);

  return (
    <div className="ui-page">
      <PageHeader
        icon={<Briefcase size={20} />}
        title="Opening Balance Sheet"
        subtitle="System users · client limit / balance cap"
        actions={
          <>
            <Button
              variant="secondary"
              icon={<Eye size={15} />}
              onClick={() => void load()}
              disabled={loading}
            >
              {loading ? 'Loading…' : 'View Report'}
            </Button>
            <Button
              variant="primary"
              icon={<Download size={15} />}
              onClick={onExport}
              disabled={!loaded || rows.length === 0}
            >
              Excel
            </Button>
          </>
        }
      />

      <section className="ui-card">
        <div className="ui-filters">
          <Field label="Order By">
            <Select
              value={orderBy}
              onChange={(e) => setOrderBy(e.target.value as 'Code' | 'Name')}
            >
              <option value="Code">Client Code</option>
              <option value="Name">Name</option>
            </Select>
          </Field>
        </div>
        {error ? (
          <p className="ui-muted" role="alert">
            {error}
          </p>
        ) : null}
        <p className="ui-muted">
          {loading ? 'Loading…' : `${rows.length} account(s)`} · Total client limit:{' '}
          {totalLimit}
        </p>
      </section>

      <DataTable
        rows={rows}
        emptyText={loading ? 'Loading…' : 'No system users found'}
        defaultPageSize={25}
        columns={[
          { key: 'user', header: 'User', render: (r) => r.username },
          { key: 'name', header: 'Name', render: (r) => r.displayName || r.username },
          { key: 'client', header: 'Angel Client', render: (r) => r.angelClientCode || '—' },
          { key: 'seg', header: 'Segments', render: (r) => r.segments },
          { key: 'limit', header: 'Client Limit', render: (r) => r.clientLimit ?? 0 },
          { key: 'exp', header: 'Expiry', render: (r) => r.expiryDate || '—' },
          {
            key: 'angel',
            header: 'Angel',
            render: (r) => (
              <Badge tone={r.hasAngelAccount ? 'green' : 'red'}>
                {r.hasAngelAccount ? 'Linked' : 'Missing'}
              </Badge>
            ),
          },
        ]}
      />
    </div>
  );
}
