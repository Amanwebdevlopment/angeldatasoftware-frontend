'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Download, RefreshCw, Search } from 'lucide-react';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { DataTable } from '@/shared/ui/DataTable';
import { Field, Input, Select } from '@/shared/ui/Field';
import { PageHeader } from '@/shared/ui/PageHeader';
import {
  emptyTradeTotals,
  listTrades,
  type TradeRow,
  type TradeTotals,
} from '@/features/trades/tradesApi';
import { listBrokerAccounts, syncAngelTrades } from '@/features/broker/brokerAccountsApi';
import { useAuth } from '@/features/auth/AuthContext';
import '@/features/dashboard/dashboard.css';

function todayIST() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function inr(n: number | null | undefined) {
  if (n == null || Number.isNaN(n)) return '—';
  return `₹${Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

function StatCard({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: 'pos' | 'neg' | 'neutral';
}) {
  const color =
    tone === 'pos' ? '#047857' : tone === 'neg' ? '#b91c1c' : undefined;
  return (
    <article className="ui-card" style={{ margin: 0, padding: '0.85rem 1rem' }}>
      <span>{label}</span>
      <strong style={{ color, display: 'block' }}>{value}</strong>
      {hint ? (
        <small className="ui-muted" style={{ display: 'block', marginTop: 4, fontSize: 12 }}>
          {hint}
        </small>
      ) : null}
    </article>
  );
}

export function TradeBookPage() {
  const { isDemo } = useAuth();
  const [rows, setRows] = useState<TradeRow[]>([]);
  const [clients, setClients] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [totals, setTotals] = useState<TradeTotals>(emptyTradeTotals());
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState('');
  const [syncMsg, setSyncMsg] = useState('');

  const [segment, setSegment] = useState('');
  const [clientCode, setClientCode] = useState('');
  const [side, setSide] = useState('');
  const [symbol, setSymbol] = useState('');
  const [from, setFrom] = useState(todayIST());
  const [to, setTo] = useState(todayIST());

  const loadClients = useCallback(async () => {
    if (isDemo) return;
    try {
      const res = await listBrokerAccounts();
      setClients(res.data.map((a) => a.clientCode));
    } catch {
      // ignore — filters still work with typed client
    }
  }, [isDemo]);

  const loadTrades = useCallback(async () => {
    if (isDemo) {
      setRows([]);
      setTotal(0);
      setTotals(emptyTradeTotals());
      setError('Demo mode: login with real backend user to load Angel trades.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await listTrades({
        from,
        to,
        clientCode,
        segment,
        side,
        symbol,
        limit: 500,
      });
      setRows(res.data.items);
      setTotal(res.data.total);
      setTotals({ ...emptyTradeTotals(), ...(res.data.totals || {}) });
    } catch (err) {
      setRows([]);
      setTotal(0);
      setTotals(emptyTradeTotals());
      setError(err instanceof Error ? err.message : 'Failed to load trades');
    } finally {
      setLoading(false);
    }
  }, [isDemo, from, to, clientCode, segment, side, symbol]);

  useEffect(() => {
    void loadClients();
  }, [loadClients]);

  useEffect(() => {
    void loadTrades();
  }, [loadTrades]);

  const segments = useMemo(() => {
    const set = new Set(rows.map((r) => r.segment || r.exchange).filter(Boolean));
    return Array.from(set).sort();
  }, [rows]);

  async function onSync() {
    if (isDemo) {
      setSyncMsg('Demo mode cannot sync Angel accounts.');
      return;
    }
    setSyncing(true);
    setSyncMsg('');
    setError('');
    try {
      const res = await syncAngelTrades();
      const ok = res.data.results.filter((r) => r.ok).length;
      const fail = res.data.results.length - ok;
      const trades = res.data.results.reduce((sum, r) => sum + r.tradeCount, 0);
      const chargesOk = res.data.results.reduce(
        (sum, r) => sum + (r.chargesEnriched || 0),
        0,
      );
      setSyncMsg(
        `Synced ${res.data.tradeDate}: ${ok} ok, ${fail} failed, ${trades} trades · Angel charges enriched ${chargesOk}.`,
      );
      await loadTrades();
      await loadClients();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sync failed');
    } finally {
      setSyncing(false);
    }
  }

  function onExportCsv() {
    const header = [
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
      'netBrokerage',
      'orderId',
      'fillId',
    ];
    const lines = [
      header.join(','),
      ...rows.map((r) => {
        const angel = r.angelBrokerage ?? 0;
        return [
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
          r.angelBrokerage ?? '',
          r.angelTotalCharges ?? '',
          (r.ourBrokerage || 0) - angel,
          r.orderId,
          r.fillId,
        ].join(',');
      }),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trade-book-${from}-${to}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const netEarn = totals.netBrokerageEarned;
  const dayPnl = totals.dayPnl;

  return (
    <div className="ui-page">
      <PageHeader
        icon={<BookOpen size={20} />}
        title="Trade Book"
        subtitle="Angel fills · our brokerage vs Angel · net earn · day MTM"
        actions={
          <>
            <Button
              variant="secondary"
              icon={<RefreshCw size={15} />}
              onClick={() => void onSync()}
              disabled={syncing || loading}
            >
              {syncing ? 'Syncing…' : 'Sync Angel'}
            </Button>
            <Button
              variant="secondary"
              icon={<Search size={15} />}
              onClick={() => void loadTrades()}
              disabled={loading}
            >
              Find Trade
            </Button>
            <Button variant="primary" icon={<Download size={15} />} onClick={onExportCsv}>
              Export
            </Button>
          </>
        }
      />

      <section className="dash-stats" style={{ marginBottom: 12 }}>
        <StatCard label="Trades" value={loading ? '…' : total} hint={`${from} → ${to}`} />
        <StatCard
          label="Active clients"
          value={loading ? '…' : totals.activeClients}
          hint="Clients with fills in range"
        />
        <StatCard
          label="Our brokerage"
          value={loading ? '…' : inr(totals.ourBrokerage)}
          hint={`Angel brok ${inr(totals.angelBrokerage)}`}
        />
        <StatCard
          label="Net brok earned"
          value={loading ? '…' : inr(netEarn)}
          hint={`Our − Angel brok · vs charges ${inr(totals.netAfterAngelCharges)}`}
          tone={netEarn > 0 ? 'pos' : netEarn < 0 ? 'neg' : 'neutral'}
        />
        <StatCard
          label="Angel charges"
          value={loading ? '…' : inr(totals.angelTotalCharges)}
          hint="Brok + taxes + fees"
        />
        <StatCard
          label="Day PnL (MTM)"
          value={loading ? '…' : dayPnl == null ? '—' : inr(dayPnl)}
          hint={
            dayPnl == null
              ? 'Live Angel positions when range includes today'
              : 'Sum of Angel getPosition net value'
          }
          tone={
            dayPnl == null ? 'neutral' : dayPnl > 0 ? 'pos' : dayPnl < 0 ? 'neg' : 'neutral'
          }
        />
      </section>

      <section className="ui-card">
        <div className="ui-filters">
          <Field label="Segment">
            <Select value={segment} onChange={(e) => setSegment(e.target.value)}>
              <option value="">All</option>
              {segments.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
              <option value="NSE">NSE</option>
              <option value="NFO">NFO</option>
              <option value="BSE">BSE</option>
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
          <Field label="Buy/Sell">
            <Select value={side} onChange={(e) => setSide(e.target.value)}>
              <option value="">All</option>
              <option value="BUY">BUY</option>
              <option value="SELL">SELL</option>
            </Select>
          </Field>
          <Field label="Symbol">
            <Input
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              placeholder="e.g. ITC"
            />
          </Field>
          <Field label="From Date">
            <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </Field>
          <Field label="To Date">
            <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </Field>
        </div>
        {syncMsg ? <p className="ui-muted">{syncMsg}</p> : null}
        {error ? (
          <p className="ui-muted" role="alert">
            {error}
          </p>
        ) : null}
        <p className="ui-muted">
          Buy value: {inr(totals.buyValue)} · Sell value: {inr(totals.sellValue)}
          {!loading && total === 0
            ? ' · Empty for this date — click Sync Angel (Angel only returns today’s trades).'
            : ''}
        </p>
      </section>

      <DataTable
        rows={rows}
        emptyText={loading ? 'Loading…' : 'No trades found'}
        columns={[
          { key: 'date', header: 'Date', render: (r) => r.tradeDate },
          { key: 'time', header: 'Time', render: (r) => r.fillTime },
          { key: 'client', header: 'Client', render: (r) => r.clientCode },
          { key: 'segment', header: 'Segment', render: (r) => r.segment || r.exchange },
          { key: 'script', header: 'Script', render: (r) => r.symbol },
          {
            key: 'side',
            header: 'Side',
            render: (r) => (
              <Badge tone={r.side === 'BUY' ? 'blue' : 'red'}>{r.side || '-'}</Badge>
            ),
          },
          { key: 'qty', header: 'Qty', render: (r) => r.qty },
          {
            key: 'lots',
            header: 'Lots',
            render: (r) => {
              const lotSize = r.lot || 1;
              const lots = lotSize > 0 ? r.qty / lotSize : r.qty;
              return Number.isInteger(lots) ? lots : Math.round(lots * 100) / 100;
            },
          },
          { key: 'mktLot', header: 'Mkt Lot', render: (r) => r.lot },
          { key: 'rate', header: 'Rate', render: (r) => r.price },
          { key: 'value', header: 'Value', render: (r) => r.tradeValue },
          {
            key: 'ourBrok',
            header: 'Our Brok',
            render: (r) => r.ourBrokerage ?? 0,
          },
          {
            key: 'angelBrok',
            header: 'Angel Brok',
            render: (r) =>
              r.angelBrokerage == null ? (
                <span title={r.chargesError || r.chargesStatus || 'pending'}>—</span>
              ) : (
                r.angelBrokerage
              ),
          },
          {
            key: 'netBrok',
            header: 'Net Brok',
            render: (r) => {
              if (r.angelBrokerage == null) return '—';
              const net = (r.ourBrokerage || 0) - r.angelBrokerage;
              return (
                <span style={{ color: net >= 0 ? '#047857' : '#b91c1c', fontWeight: 600 }}>
                  {Math.round(net * 10000) / 10000}
                </span>
              );
            },
          },
          {
            key: 'angelTotal',
            header: 'Angel Charges',
            render: (r) =>
              r.angelTotalCharges == null ? (
                <span title={r.chargesError || r.chargesStatus || 'pending'}>—</span>
              ) : (
                r.angelTotalCharges
              ),
          },
          { key: 'order', header: 'Order Id', render: (r) => r.orderId },
        ]}
      />
    </div>
  );
}
