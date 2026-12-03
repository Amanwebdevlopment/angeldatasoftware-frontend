'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Download, Eye } from 'lucide-react';
import { Button } from '@/shared/ui/Button';
import { DataTable } from '@/shared/ui/DataTable';
import { Field, Input, Select } from '@/shared/ui/Field';
import { PageHeader } from '@/shared/ui/PageHeader';
import { useAuth } from '@/features/auth/AuthContext';
import { listBrokerAccounts } from '@/features/broker/brokerAccountsApi';
import {
  getCarryForwardClose,
  listCarryForwardCloses,
} from '@/features/carryForward/carryForwardApi';
import { listAllTrades } from '@/features/trades/tradesApi';
import { downloadCsv, monthStartIST, todayIST } from './reportUtils';

type LedgerLine = {
  id: string;
  date: string;
  clientCode: string;
  particular: string;
  debit: number;
  credit: number;
  balance: number;
};

type RawLine = {
  date: string;
  particular: string;
  debit: number;
  credit: number;
  sort: string;
};

export function LedgerReportPage() {
  const { isDemo } = useAuth();
  const [clients, setClients] = useState<string[]>([]);
  const [clientCode, setClientCode] = useState('');
  const [from, setFrom] = useState(monthStartIST());
  const [to, setTo] = useState(todayIST());
  const [lines, setLines] = useState<LedgerLine[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (isDemo) return;
    void listBrokerAccounts()
      .then((res) => {
        const codes = res.data.map((a) => a.clientCode);
        setClients(codes);
        setClientCode((prev) => prev || codes[0] || '');
      })
      .catch(() => undefined);
  }, [isDemo]);

  const load = useCallback(async () => {
    if (isDemo) {
      setError('Demo mode: login with Admin to view ledger.');
      setLines([]);
      setLoaded(true);
      return;
    }
    if (!clientCode) {
      setError('Select a client.');
      setLines([]);
      setLoaded(true);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const code = clientCode.toUpperCase();
      const [tradeRes, closesRes] = await Promise.all([
        listAllTrades({ from, to, clientCode: code }),
        listCarryForwardCloses(),
      ]);

      const closesInRange = closesRes.data.filter(
        (c) => c.closeDate >= from && c.closeDate <= to && c.status === 'ok',
      );

      const cfLines = (
        await Promise.all(
          closesInRange.map(async (c) => {
            try {
              const detail = await getCarryForwardClose(c.id);
              return detail.data.lines
                .filter((l) => l.clientCode === code)
                .map((l) => ({ ...l, closeDate: c.closeDate }));
            } catch {
              return [];
            }
          }),
        )
      ).flat();

      const raw: RawLine[] = [];

      for (const t of tradeRes.items) {
        const brok = Number(t.ourBrokerage) || 0;
        if (!brok) continue;
        raw.push({
          date: t.tradeDate,
          particular: `Trade brok · ${t.symbol} · ${t.side} ${t.qty}@${t.price}`,
          debit: brok,
          credit: 0,
          sort: `${t.tradeDate}T${t.fillTime || '00:00:00'}-T-${t.id}`,
        });
      }

      for (const l of cfLines) {
        if (l.ourBrokerage) {
          raw.push({
            date: l.closeDate,
            particular: `CF brok · ${l.symbol} · ${l.segment}`,
            debit: Number(l.ourBrokerage) || 0,
            credit: 0,
            sort: `${l.closeDate}T23:50:00-CFB-${l.id}`,
          });
        }
        if (l.interestAmount) {
          raw.push({
            date: l.closeDate,
            particular: `CF interest ${l.interestPct}% · ${l.symbol}`,
            debit: Number(l.interestAmount) || 0,
            credit: 0,
            sort: `${l.closeDate}T23:59:00-CFI-${l.id}`,
          });
        }
      }

      raw.sort((a, b) => a.sort.localeCompare(b.sort));
      let bal = 0;
      setLines(
        raw.map((r, i) => {
          bal += r.debit - r.credit;
          return {
            id: `${i}-${r.sort}`,
            date: r.date,
            clientCode: code,
            particular: r.particular,
            debit: Math.round(r.debit * 10000) / 10000,
            credit: Math.round(r.credit * 10000) / 10000,
            balance: Math.round(bal * 10000) / 10000,
          };
        }),
      );
      setLoaded(true);
    } catch (err) {
      setLines([]);
      setError(err instanceof Error ? err.message : 'Failed to load ledger');
      setLoaded(true);
    } finally {
      setLoading(false);
    }
  }, [isDemo, clientCode, from, to]);

  useEffect(() => {
    if (clientCode) void load();
  }, [load, clientCode]);

  const summary = useMemo(() => {
    const debit = lines.reduce((s, r) => s + r.debit, 0);
    const credit = lines.reduce((s, r) => s + r.credit, 0);
    const balance = lines.length ? lines[lines.length - 1]!.balance : 0;
    return {
      debit: Math.round(debit * 10000) / 10000,
      credit: Math.round(credit * 10000) / 10000,
      balance: Math.round(balance * 10000) / 10000,
    };
  }, [lines]);

  function onExport() {
    downloadCsv(
      `ledger-${clientCode || 'all'}-${from}-${to}.csv`,
      ['date', 'clientCode', 'particular', 'debit', 'credit', 'balance'],
      lines.map((r) => [r.date, r.clientCode, r.particular, r.debit, r.credit, r.balance]),
    );
  }

  return (
    <div className="ui-page">
      <PageHeader
        icon={<BookOpen size={20} />}
        title="Ledger Report"
        subtitle="Client charges ledger · trade brokerage + CF brok / interest"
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
              disabled={!loaded || lines.length === 0}
            >
              Excel
            </Button>
          </>
        }
      />

      <section className="ui-card">
        <div className="ui-filters">
          <Field label="Client">
            <Select value={clientCode} onChange={(e) => setClientCode(e.target.value)}>
              {clients.length === 0 ? <option value="">No clients</option> : null}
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
          {loading ? 'Loading…' : `${lines.length} line(s)`} · Debit: {summary.debit} · Credit:{' '}
          {summary.credit} · Closing: {summary.balance}
        </p>
      </section>

      <DataTable
        rows={lines}
        emptyText={
          loading
            ? 'Loading…'
            : 'No ledger lines — sync trades / run CF close for this client & dates'
        }
        defaultPageSize={25}
        columns={[
          { key: 'date', header: 'Date', render: (r) => r.date },
          { key: 'particular', header: 'Particular', render: (r) => r.particular },
          { key: 'debit', header: 'Debit', render: (r) => (r.debit ? r.debit : '') },
          { key: 'credit', header: 'Credit', render: (r) => (r.credit ? r.credit : '') },
          { key: 'bal', header: 'Balance', render: (r) => r.balance },
        ]}
      />
    </div>
  );
}
