'use client';

import { useCallback, useEffect, useState } from 'react';
import { Download, Eye, Scale } from 'lucide-react';
import { Button } from '@/shared/ui/Button';
import { DataTable } from '@/shared/ui/DataTable';
import { Field, Input, Select } from '@/shared/ui/Field';
import { PageHeader } from '@/shared/ui/PageHeader';
import { useAuth } from '@/features/auth/AuthContext';
import {
  getCarryForwardClose,
  listCarryForwardCloses,
} from '@/features/carryForward/carryForwardApi';
import { listAllTrades } from '@/features/trades/tradesApi';
import { downloadCsv, monthStartIST, REPORT_SEGMENTS, todayIST } from './reportUtils';

type TrialRow = {
  id: string;
  clientCode: string;
  trades: number;
  ourBrokerage: number;
  angelBrokerage: number;
  angelTotalCharges: number;
  cfBrokerage: number;
  cfInterest: number;
  totalDebit: number;
};

export function TrialBalancePage() {
  const { isDemo } = useAuth();
  const [segment, setSegment] = useState('');
  const [orderBy, setOrderBy] = useState<'Code' | 'Name'>('Code');
  const [from, setFrom] = useState(monthStartIST());
  const [to, setTo] = useState(todayIST());
  const [rows, setRows] = useState<TrialRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    if (isDemo) {
      setError('Demo mode: login with Admin to view trial balance.');
      setRows([]);
      setLoaded(true);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const [tradeRes, closesRes] = await Promise.all([
        listAllTrades({ from, to, segment }),
        listCarryForwardCloses(),
      ]);

      const map = new Map<string, TrialRow>();
      const ensure = (code: string) => {
        const key = code.toUpperCase();
        let row = map.get(key);
        if (!row) {
          row = {
            id: key,
            clientCode: key,
            trades: 0,
            ourBrokerage: 0,
            angelBrokerage: 0,
            angelTotalCharges: 0,
            cfBrokerage: 0,
            cfInterest: 0,
            totalDebit: 0,
          };
          map.set(key, row);
        }
        return row;
      };

      for (const t of tradeRes.items) {
        const row = ensure(t.clientCode);
        row.trades += 1;
        row.ourBrokerage += t.ourBrokerage || 0;
        row.angelBrokerage += t.angelBrokerage || 0;
        row.angelTotalCharges += t.angelTotalCharges || 0;
      }

      const closesInRange = closesRes.data.filter(
        (c) => c.closeDate >= from && c.closeDate <= to && c.status === 'ok',
      );
      for (const c of closesInRange) {
        try {
          const detail = await getCarryForwardClose(c.id);
          for (const l of detail.data.lines) {
            if (segment && l.segment.toUpperCase() !== segment.toUpperCase()) continue;
            const row = ensure(l.clientCode);
            row.cfBrokerage += l.ourBrokerage || 0;
            row.cfInterest += l.interestAmount || 0;
          }
        } catch {
          // skip close detail errors
        }
      }

      const list = Array.from(map.values()).map((r) => ({
        ...r,
        ourBrokerage: Math.round(r.ourBrokerage * 10000) / 10000,
        angelBrokerage: Math.round(r.angelBrokerage * 10000) / 10000,
        angelTotalCharges: Math.round(r.angelTotalCharges * 10000) / 10000,
        cfBrokerage: Math.round(r.cfBrokerage * 10000) / 10000,
        cfInterest: Math.round(r.cfInterest * 10000) / 10000,
        totalDebit:
          Math.round(
            (r.ourBrokerage + r.cfBrokerage + r.cfInterest) * 10000,
          ) / 10000,
      }));

      list.sort((a, b) =>
        orderBy === 'Name'
          ? a.clientCode.localeCompare(b.clientCode)
          : a.clientCode.localeCompare(b.clientCode),
      );
      setRows(list);
      setLoaded(true);
    } catch (err) {
      setRows([]);
      setError(err instanceof Error ? err.message : 'Failed to load trial balance');
      setLoaded(true);
    } finally {
      setLoading(false);
    }
  }, [isDemo, from, to, segment, orderBy]);

  useEffect(() => {
    void load();
  }, [load]);

  function onExport() {
    downloadCsv(
      `trial-balance-${from}-${to}.csv`,
      [
        'clientCode',
        'trades',
        'ourBrokerage',
        'angelBrokerage',
        'angelTotalCharges',
        'cfBrokerage',
        'cfInterest',
        'totalDebit',
      ],
      rows.map((r) => [
        r.clientCode,
        r.trades,
        r.ourBrokerage,
        r.angelBrokerage,
        r.angelTotalCharges,
        r.cfBrokerage,
        r.cfInterest,
        r.totalDebit,
      ]),
    );
  }

  const totals = rows.reduce(
    (acc, r) => {
      acc.our += r.ourBrokerage;
      acc.angel += r.angelBrokerage;
      acc.cfBrok += r.cfBrokerage;
      acc.cfInt += r.cfInterest;
      acc.debit += r.totalDebit;
      return acc;
    },
    { our: 0, angel: 0, cfBrok: 0, cfInt: 0, debit: 0 },
  );

  return (
    <div className="ui-page">
      <PageHeader
        icon={<Scale size={20} />}
        title="Trial Balance"
        subtitle="Client-wise brokerage & CF interest totals"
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
          <Field label="Order By">
            <Select
              value={orderBy}
              onChange={(e) => setOrderBy(e.target.value as 'Code' | 'Name')}
            >
              <option value="Code">Code</option>
              <option value="Name">Name</option>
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
          {loading ? 'Loading…' : `${rows.length} client(s)`} · Our brok:{' '}
          {Math.round(totals.our * 10000) / 10000} · CF brok:{' '}
          {Math.round(totals.cfBrok * 10000) / 10000} · CF interest:{' '}
          {Math.round(totals.cfInt * 10000) / 10000} · Total debit:{' '}
          {Math.round(totals.debit * 10000) / 10000}
        </p>
      </section>

      <DataTable
        rows={rows}
        emptyText={loading ? 'Loading…' : 'No balances for selected filters'}
        defaultPageSize={25}
        columns={[
          { key: 'client', header: 'Client', render: (r) => r.clientCode },
          { key: 'trades', header: 'Trades', render: (r) => r.trades },
          { key: 'our', header: 'Our Brok', render: (r) => r.ourBrokerage },
          { key: 'angel', header: 'Angel Brok', render: (r) => r.angelBrokerage },
          { key: 'ach', header: 'Angel Charges', render: (r) => r.angelTotalCharges },
          { key: 'cfb', header: 'CF Brok', render: (r) => r.cfBrokerage },
          { key: 'cfi', header: 'CF Interest', render: (r) => r.cfInterest },
          { key: 'debit', header: 'Total Debit', render: (r) => r.totalDebit },
        ]}
      />
    </div>
  );
}
