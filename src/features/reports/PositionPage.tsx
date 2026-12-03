'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChartColumn, RefreshCw, Search } from 'lucide-react';
import { Button } from '../../shared/ui/Button';
import { DataTable } from '../../shared/ui/DataTable';
import { Field, Select } from '../../shared/ui/Field';
import { PageHeader } from '../../shared/ui/PageHeader';
import { useAuth } from '@/features/auth/AuthContext';
import { listBrokerAccounts } from '@/features/broker/brokerAccountsApi';
import { PositionCfHistoryModal } from './PositionCfHistoryModal';
import { listAngelPositions, type PositionRow } from './positionsApi';

export function PositionPage() {
  const { isDemo } = useAuth();
  const [rows, setRows] = useState<PositionRow[]>([]);
  const [clients, setClients] = useState<string[]>([]);
  const [clientCode, setClientCode] = useState('');
  const [segment, setSegment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [historyFor, setHistoryFor] = useState<PositionRow | null>(null);
  const loadSeq = useRef(0);
  const rowsRef = useRef<PositionRow[]>([]);
  const lastGoodAt = useRef(0);
  rowsRef.current = rows;

  const loadClients = useCallback(async () => {
    if (isDemo) return;
    try {
      const res = await listBrokerAccounts();
      setClients(res.data.map((a) => a.clientCode));
    } catch {
      // ignore
    }
  }, [isDemo]);

  const loadPositions = useCallback(async () => {
    if (isDemo) {
      setRows([]);
      setError('Login with Admin to load Angel positions.');
      return;
    }
    const seq = ++loadSeq.current;
    setLoading(true);
    setError('');
    try {
      const res = await listAngelPositions({
        clientCode: clientCode || undefined,
      });
      if (seq !== loadSeq.current) return;
      const next = res.data.items;
      if (next.length > 0) {
        lastGoodAt.current = Date.now();
        setRows(next);
      } else if (
        rowsRef.current.length === 0 ||
        Date.now() - lastGoodAt.current > 15_000
      ) {
        // Accept empty only if we never had rows, or last good snapshot is stale.
        setRows(next);
      }
      // else: ignore flaky back-to-back Angel empty response
    } catch (err) {
      if (seq !== loadSeq.current) return;
      setRows([]);
      setError(err instanceof Error ? err.message : 'Failed to load positions');
    } finally {
      if (seq === loadSeq.current) setLoading(false);
    }
  }, [isDemo, clientCode]);

  useEffect(() => {
    void loadClients();
  }, [loadClients]);

  useEffect(() => {
    void loadPositions();
  }, [loadPositions]);

  const segments = useMemo(() => {
    const set = new Set(rows.map((r) => r.segment || r.exchange).filter(Boolean));
    return Array.from(set).sort();
  }, [rows]);

  const filtered = useMemo(() => {
    if (!segment) return rows;
    return rows.filter((r) => (r.segment || r.exchange) === segment);
  }, [rows, segment]);

  const isTodayOpen = (r: PositionRow) => {
    if (r.todayOpen) return true;
    const p = String(r.productType || '').toUpperCase();
    if (p === 'INTRADAY' || p === 'MIS' || p === 'BO' || p === 'CO') return false;
    return r.netQty !== 0;
  };

  const openHistory = (r: PositionRow) => setHistoryFor(r);

  const cfClickable = (r: PositionRow, label: string | number) => (
    <button type="button" className="ui-linkish" onClick={() => openHistory(r)} title="Open CF history">
      {label}
    </button>
  );

  return (
    <div className="ui-page">
      <PageHeader
        icon={<ChartColumn size={20} />}
        title="Position Report"
        subtitle="Live Angel positions"
        actions={
          <Button
            variant="primary"
            icon={loading ? <RefreshCw size={15} className="spin" /> : <Search size={15} />}
            onClick={() => void loadPositions()}
            disabled={loading || isDemo}
          >
            {loading ? 'Loading…' : 'Get Position'}
          </Button>
        }
      />

      <section className="ui-card">
        <div className="ui-filters">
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
          <Field label="Segment">
            <Select value={segment} onChange={(e) => setSegment(e.target.value)}>
              <option value="">All</option>
              {segments.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        {error ? (
          <p className="ui-muted" role="alert">
            {error}
          </p>
        ) : (
          <p className="ui-muted">{filtered.length} position(s)</p>
        )}
      </section>

      <DataTable
        rows={filtered}
        emptyText={loading ? 'Loading Angel positions…' : 'No open positions'}
        columns={[
          { key: 'client', header: 'Client', render: (r) => r.clientCode },
          { key: 'segment', header: 'Segment', render: (r) => r.segment || r.exchange },
          { key: 'script', header: 'Script', render: (r) => r.symbol },
          { key: 'product', header: 'Product', render: (r) => r.productType },
          { key: 'buy', header: 'Buy Qty', render: (r) => r.buyQty },
          { key: 'sell', header: 'Sell Qty', render: (r) => r.sellQty },
          { key: 'net', header: 'Net Qty', render: (r) => r.netQty },
          { key: 'avg', header: 'Avg Rate', render: (r) => r.avgRate },
          {
            key: 'mtm',
            header: 'Net Value',
            render: (r) => (
              <span
                style={{
                  color: r.netValue >= 0 ? '#047857' : '#b91c1c',
                  fontWeight: 700,
                }}
              >
                {r.netValue}
              </span>
            ),
          },
          {
            key: 'cfDays',
            header: 'CF Days',
            render: (r) => {
              if (r.netQty === 0) return '—';
              const days = r.cfDays ?? 0;
              const label = isTodayOpen(r)
                ? days
                  ? `${days} · open today`
                  : 'open today'
                : days || 0;
              return cfClickable(r, label);
            },
          },
          {
            key: 'cfBrok',
            header: 'CF Brok',
            render: (r) => {
              if (r.netQty === 0) return '—';
              const charged = r.cfBrokerage ?? 0;
              const label = charged || (isTodayOpen(r) ? 'open today' : 0);
              return cfClickable(r, label);
            },
          },
          {
            key: 'cfInt',
            header: 'CF Interest',
            render: (r) => {
              if (r.netQty === 0) return '—';
              const charged = r.cfInterest ?? 0;
              const label = charged || (isTodayOpen(r) ? 'open today' : 0);
              return cfClickable(r, label);
            },
          },
        ]}
      />

      {historyFor ? (
        <PositionCfHistoryModal position={historyFor} onClose={() => setHistoryFor(null)} />
      ) : null}
    </div>
  );
}
