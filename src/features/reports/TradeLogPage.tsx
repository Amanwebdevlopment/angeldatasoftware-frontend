'use client';

import { useCallback, useEffect, useState } from 'react';
import { Eye, ListOrdered } from 'lucide-react';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { DataTable } from '@/shared/ui/DataTable';
import { Field, Input, Select } from '@/shared/ui/Field';
import { PageHeader } from '@/shared/ui/PageHeader';
import { useAuth } from '@/features/auth/AuthContext';
import { listBrokerAccounts } from '@/features/broker/brokerAccountsApi';
import { listAllTrades, type TradeRow } from '@/features/trades/tradesApi';
import { monthStartIST, REPORT_SEGMENTS, todayIST } from './reportUtils';

export function TradeLogPage() {
  const { isDemo } = useAuth();
  const [clients, setClients] = useState<string[]>([]);
  const [segment, setSegment] = useState('');
  const [clientCode, setClientCode] = useState('');
  const [logFor, setLogFor] = useState<'trade' | 'order'>('trade');
  const [from, setFrom] = useState(monthStartIST());
  const [to, setTo] = useState(todayIST());
  const [rows, setRows] = useState<TradeRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isDemo) return;
    void listBrokerAccounts()
      .then((res) => setClients(res.data.map((a) => a.clientCode)))
      .catch(() => undefined);
  }, [isDemo]);

  const load = useCallback(async () => {
    if (isDemo) {
      setError('Demo mode: login with Admin to view logs.');
      setRows([]);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await listAllTrades({ from, to, clientCode, segment });
      setRows(res.items);
    } catch (err) {
      setRows([]);
      setError(err instanceof Error ? err.message : 'Failed to load log');
    } finally {
      setLoading(false);
    }
  }, [isDemo, from, to, clientCode, segment]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="ui-page">
      <PageHeader
        icon={<ListOrdered size={20} />}
        title="Order / Trade Log"
        subtitle="Angel fill audit trail (order id · fill id · time)"
        actions={
          <Button
            variant="primary"
            icon={<Eye size={15} />}
            onClick={() => void load()}
            disabled={loading}
          >
            {loading ? 'Loading…' : 'Find Log'}
          </Button>
        }
      />

      <section className="ui-card">
        <div className="ui-filters">
          <Field label="Log For">
            <Select
              value={logFor}
              onChange={(e) => setLogFor(e.target.value as 'trade' | 'order')}
            >
              <option value="trade">Trade Log</option>
              <option value="order">Order Log</option>
            </Select>
          </Field>
          <Field label="Segment">
            <Select value={segment} onChange={(e) => setSegment(e.target.value)}>
              <option value="">All</option>
              {REPORT_SEGMENTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Client">
            <Select value={clientCode} onChange={(e) => setClientCode(e.target.value)}>
              <option value="">All</option>
              {clients.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="From Date">
            <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </Field>
          <Field label="To Date">
            <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </Field>
        </div>
        {error ? (
          <p className="ui-muted" role="alert">
            {error}
          </p>
        ) : null}
        <p className="ui-muted">{loading ? 'Loading…' : `${rows.length} log row(s)`}</p>
      </section>

      <DataTable
        rows={rows}
        emptyText={loading ? 'Loading…' : 'No log rows for selected filters'}
        defaultPageSize={25}
        columns={
          logFor === 'order'
            ? [
                { key: 'date', header: 'Date', render: (r) => r.tradeDate },
                { key: 'time', header: 'Fill Time', render: (r) => r.fillTime },
                { key: 'client', header: 'Client', render: (r) => r.clientCode },
                { key: 'order', header: 'Order Id', render: (r) => r.orderId || '—' },
                { key: 'fill', header: 'Fill Id', render: (r) => r.fillId || '—' },
                { key: 'script', header: 'Script', render: (r) => r.symbol },
                {
                  key: 'side',
                  header: 'Side',
                  render: (r) => (
                    <Badge tone={r.side === 'BUY' ? 'blue' : 'red'}>{r.side || '-'}</Badge>
                  ),
                },
                { key: 'qty', header: 'Qty', render: (r) => r.qty },
                { key: 'rate', header: 'Rate', render: (r) => r.price },
                { key: 'status', header: 'Charges', render: (r) => r.chargesStatus },
              ]
            : [
                { key: 'date', header: 'Date', render: (r) => r.tradeDate },
                { key: 'time', header: 'Time', render: (r) => r.fillTime },
                { key: 'client', header: 'Client', render: (r) => r.clientCode },
                { key: 'seg', header: 'Segment', render: (r) => r.segment || r.exchange },
                { key: 'script', header: 'Script', render: (r) => r.symbol },
                {
                  key: 'side',
                  header: 'Side',
                  render: (r) => (
                    <Badge tone={r.side === 'BUY' ? 'blue' : 'red'}>{r.side || '-'}</Badge>
                  ),
                },
                { key: 'qty', header: 'Qty', render: (r) => r.qty },
                { key: 'rate', header: 'Rate', render: (r) => r.price },
                { key: 'value', header: 'Value', render: (r) => r.tradeValue },
                { key: 'our', header: 'Our Brok', render: (r) => r.ourBrokerage ?? 0 },
                { key: 'order', header: 'Order Id', render: (r) => r.orderId || '—' },
                { key: 'fill', header: 'Fill Id', render: (r) => r.fillId || '—' },
              ]
        }
      />
    </div>
  );
}
