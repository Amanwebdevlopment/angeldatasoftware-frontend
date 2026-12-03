'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Download, Eye, FileText } from 'lucide-react';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { DataTable } from '@/shared/ui/DataTable';
import { Field, Input, Select } from '@/shared/ui/Field';
import { PageHeader } from '@/shared/ui/PageHeader';
import { useAuth } from '@/features/auth/AuthContext';
import { listBrokerAccounts } from '@/features/broker/brokerAccountsApi';
import { listAllTrades, type TradeRow } from '@/features/trades/tradesApi';
import { downloadCsv, monthStartIST, REPORT_SEGMENTS, todayIST } from './reportUtils';

type BrokAgg = {
  id: string;
  clientCode: string;
  segment: string;
  trades: number;
  qty: number;
  tradeValue: number;
  ourBrokerage: number;
  angelBrokerage: number;
  angelTotalCharges: number;
};

export function TradeReportPage() {
  const { isDemo } = useAuth();
  const [clients, setClients] = useState<string[]>([]);
  const [segment, setSegment] = useState('');
  const [clientCode, setClientCode] = useState('');
  const [reportType, setReportType] = useState<'trade' | 'brokerage'>('trade');
  const [from, setFrom] = useState(monthStartIST());
  const [to, setTo] = useState(todayIST());
  const [rows, setRows] = useState<TradeRow[]>([]);
  const [totals, setTotals] = useState({ ourBrokerage: 0, angelBrokerage: 0, angelTotalCharges: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (isDemo) return;
    void listBrokerAccounts()
      .then((res) => setClients(res.data.map((a) => a.clientCode)))
      .catch(() => undefined);
  }, [isDemo]);

  const load = useCallback(async () => {
    if (isDemo) {
      setError('Demo mode: login with Admin to view reports.');
      setRows([]);
      setLoaded(true);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await listAllTrades({ from, to, clientCode, segment });
      setRows(res.items);
      setTotals(res.totals);
      setLoaded(true);
    } catch (err) {
      setRows([]);
      setError(err instanceof Error ? err.message : 'Failed to load trade report');
      setLoaded(true);
    } finally {
      setLoading(false);
    }
  }, [isDemo, from, to, clientCode, segment]);

  useEffect(() => {
    void load();
  }, [load]);

  const brokerageRows = useMemo(() => {
    const map = new Map<string, BrokAgg>();
    for (const r of rows) {
      const key = `${r.clientCode}|${r.segment || r.exchange}`;
      const cur = map.get(key) || {
        id: key,
        clientCode: r.clientCode,
        segment: r.segment || r.exchange,
        trades: 0,
        qty: 0,
        tradeValue: 0,
        ourBrokerage: 0,
        angelBrokerage: 0,
        angelTotalCharges: 0,
      };
      cur.trades += 1;
      cur.qty += r.qty || 0;
      cur.tradeValue += r.tradeValue || 0;
      cur.ourBrokerage += r.ourBrokerage || 0;
      cur.angelBrokerage += r.angelBrokerage || 0;
      cur.angelTotalCharges += r.angelTotalCharges || 0;
      map.set(key, cur);
    }
    return Array.from(map.values()).sort((a, b) =>
      a.clientCode === b.clientCode
        ? a.segment.localeCompare(b.segment)
        : a.clientCode.localeCompare(b.clientCode),
    );
  }, [rows]);

  function onExport() {
    if (reportType === 'brokerage') {
      downloadCsv(
        `brokerage-report-${from}-${to}.csv`,
        [
          'clientCode',
          'segment',
          'trades',
          'qty',
          'tradeValue',
          'ourBrokerage',
          'angelBrokerage',
          'angelTotalCharges',
        ],
        brokerageRows.map((r) => [
          r.clientCode,
          r.segment,
          r.trades,
          r.qty,
          r.tradeValue,
          r.ourBrokerage,
          r.angelBrokerage,
          r.angelTotalCharges,
        ]),
      );
      return;
    }
    downloadCsv(
      `trade-report-${from}-${to}.csv`,
      [
        'tradeDate',
        'fillTime',
        'clientCode',
        'segment',
        'symbol',
        'side',
        'qty',
        'price',
        'tradeValue',
        'ourBrokerage',
        'angelBrokerage',
        'angelTotalCharges',
        'orderId',
      ],
      rows.map((r) => [
        r.tradeDate,
        r.fillTime,
        r.clientCode,
        r.segment,
        r.symbol,
        r.side,
        r.qty,
        r.price,
        r.tradeValue,
        r.ourBrokerage,
        r.angelBrokerage,
        r.angelTotalCharges,
        r.orderId,
      ]),
    );
  }

  return (
    <div className="ui-page">
      <PageHeader
        icon={<FileText size={20} />}
        title="Trade Report"
        subtitle="Angel trades · our brokerage vs Angel charges"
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
          <Field label="Report Type">
            <Select
              value={reportType}
              onChange={(e) => setReportType(e.target.value as 'trade' | 'brokerage')}
            >
              <option value="trade">Trade Detail</option>
              <option value="brokerage">Brokerage Summary</option>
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
        <p className="ui-muted">
          {loading
            ? 'Loading…'
            : `${rows.length} trade(s)`}{' '}
          · Our brok: {totals.ourBrokerage} · Angel brok: {totals.angelBrokerage} · Angel charges:{' '}
          {totals.angelTotalCharges}
        </p>
      </section>

      {reportType === 'trade' ? (
        <DataTable
          rows={rows}
          emptyText={loading ? 'Loading…' : 'No trades for selected filters'}
          defaultPageSize={25}
          columns={[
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
            {
              key: 'angel',
              header: 'Angel Brok',
              render: (r) => (r.angelBrokerage == null ? '—' : r.angelBrokerage),
            },
            {
              key: 'charges',
              header: 'Angel Charges',
              render: (r) => (r.angelTotalCharges == null ? '—' : r.angelTotalCharges),
            },
          ]}
        />
      ) : (
        <DataTable
          rows={brokerageRows}
          emptyText={loading ? 'Loading…' : 'No brokerage rows for selected filters'}
          defaultPageSize={25}
          columns={[
            { key: 'client', header: 'Client', render: (r) => r.clientCode },
            { key: 'seg', header: 'Segment', render: (r) => r.segment },
            { key: 'trades', header: 'Trades', render: (r) => r.trades },
            { key: 'qty', header: 'Qty', render: (r) => r.qty },
            {
              key: 'value',
              header: 'Value',
              render: (r) => Math.round(r.tradeValue * 100) / 100,
            },
            {
              key: 'our',
              header: 'Our Brok',
              render: (r) => Math.round(r.ourBrokerage * 10000) / 10000,
            },
            {
              key: 'angel',
              header: 'Angel Brok',
              render: (r) => Math.round(r.angelBrokerage * 10000) / 10000,
            },
            {
              key: 'charges',
              header: 'Angel Charges',
              render: (r) => Math.round(r.angelTotalCharges * 10000) / 10000,
            },
          ]}
        />
      )}
    </div>
  );
}
