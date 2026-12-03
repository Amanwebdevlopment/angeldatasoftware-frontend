'use client';

import { useCallback, useEffect, useState } from 'react';
import { Calculator, Play, RefreshCw } from 'lucide-react';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { DataTable } from '@/shared/ui/DataTable';
import { PageHeader } from '@/shared/ui/PageHeader';
import { useAuth } from '@/features/auth/AuthContext';
import {
  getCarryForwardClose,
  listCarryForwardCloses,
  runCarryForwardClose,
  type CarryForwardCloseRow,
  type CarryForwardLineRow,
} from './carryForwardApi';

export function CarryForwardPage() {
  const { isDemo } = useAuth();
  const [closes, setCloses] = useState<CarryForwardCloseRow[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [lines, setLines] = useState<CarryForwardLineRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const loadCloses = useCallback(async () => {
    if (isDemo) {
      setCloses([]);
      setError('Demo mode: login with Admin for carry-forward closes.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await listCarryForwardCloses();
      setCloses(res.data);
      setSelectedId((prev) => prev || res.data[0]?.id || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load closes');
    } finally {
      setLoading(false);
    }
  }, [isDemo]);

  const loadLines = useCallback(async () => {
    if (!selectedId || isDemo) {
      setLines([]);
      return;
    }
    try {
      const res = await getCarryForwardClose(selectedId);
      setLines(res.data.lines);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load close detail');
    }
  }, [selectedId, isDemo]);

  useEffect(() => {
    void loadCloses();
  }, [loadCloses]);

  useEffect(() => {
    void loadLines();
  }, [loadLines]);

  async function onRun(force = false) {
    if (isDemo) return;
    setRunning(true);
    setMsg('');
    setError('');
    try {
      const res = await runCarryForwardClose({ force });
      setMsg(
        `Close ${res.data.closeDate}: ${res.data.lineCount} CF lines · Our brok ${res.data.totalOurBrokerage} · Daily brok ${res.data.totalDailyTradeBrokerage} · Interest ${res.data.totalInterest}`,
      );
      setSelectedId(res.data.id);
      await loadCloses();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Run failed');
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="ui-page">
      <PageHeader
        icon={<Calculator size={20} />}
        title="Carry Forward Close"
        subtitle="Segment-close CF positions · brokerage + interest · previous closes"
        actions={
          <>
            <Button variant="secondary" icon={<RefreshCw size={15} />} onClick={() => void loadCloses()}>
              Refresh
            </Button>
            <Button
              variant="secondary"
              icon={<Play size={15} />}
              onClick={() => void onRun(true)}
              disabled={running || isDemo}
            >
              Re-run today
            </Button>
            <Button
              variant="primary"
              icon={<Play size={15} />}
              onClick={() => void onRun(false)}
              disabled={running || isDemo}
            >
              {running ? 'Running…' : 'Run CF Close'}
            </Button>
          </>
        }
      />

      {msg ? <p className="ui-muted">{msg}</p> : null}
      {error ? (
        <p className="ui-muted" role="alert">
          {error}
        </p>
      ) : null}

      <section className="ui-card">
        <h2 className="ui-section-title">Previous closes</h2>
        <DataTable
          rows={closes}
          emptyText={loading ? 'Loading…' : 'No carry-forward closes yet'}
          columns={[
            {
              key: 'date',
              header: 'Close Date',
              render: (r) => (
                <button
                  type="button"
                  className="ui-linkish"
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: 'inherit',
                    textDecoration: selectedId === r.id ? 'underline' : 'none',
                    cursor: 'pointer',
                    fontWeight: selectedId === r.id ? 700 : 400,
                  }}
                  onClick={() => setSelectedId(r.id)}
                >
                  {r.closeDate}
                </button>
              ),
            },
            { key: 'trigger', header: 'Trigger', render: (r) => r.trigger },
            {
              key: 'status',
              header: 'Status',
              render: (r) => (
                <Badge tone={r.status === 'ok' ? 'green' : r.status === 'error' ? 'red' : 'blue'}>
                  {r.status}
                </Badge>
              ),
            },
            { key: 'accounts', header: 'Accounts', render: (r) => r.accountCount },
            { key: 'lines', header: 'CF Lines', render: (r) => r.lineCount },
            { key: 'our', header: 'CF Brok', render: (r) => r.totalOurBrokerage },
            { key: 'daily', header: 'Daily Brok', render: (r) => r.totalDailyTradeBrokerage },
            { key: 'int', header: 'Interest', render: (r) => r.totalInterest },
          ]}
        />
      </section>

      <section className="ui-card" style={{ marginTop: 16 }}>
        <h2 className="ui-section-title">Close detail</h2>
        <DataTable
          rows={lines}
          emptyText={selectedId ? 'No CF lines in this close' : 'Select a previous close'}
          columns={[
            { key: 'user', header: 'User', render: (r) => r.username || '-' },
            { key: 'client', header: 'Client', render: (r) => r.clientCode },
            { key: 'seg', header: 'Segment', render: (r) => r.segment },
            { key: 'sym', header: 'Symbol', render: (r) => r.symbol },
            { key: 'qty', header: 'Net Qty', render: (r) => r.netQty },
            { key: 'avg', header: 'Avg', render: (r) => r.avgRate },
            { key: 'val', header: 'Net Value', render: (r) => r.netValue },
            { key: 'cfBrok', header: 'CF Brok', render: (r) => r.ourBrokerage },
            { key: 'dayBrok', header: 'Daily Brok', render: (r) => r.dailyTradeBrokerage },
            {
              key: 'interest',
              header: 'Interest',
              render: (r) => `${r.interestAmount} (${r.interestPct}% p.a.)`,
            },
          ]}
        />
      </section>
    </div>
  );
}
