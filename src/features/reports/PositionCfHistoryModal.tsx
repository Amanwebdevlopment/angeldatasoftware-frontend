'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import {
  getPositionCfHistory,
  type PositionCfHistory,
  type PositionRow,
} from './positionsApi';

function formatWhen(iso: string | null) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function sideTone(side: string): 'green' | 'red' | 'blue' {
  const s = side.toUpperCase();
  if (s === 'BUY' || s === 'LONG') return 'green';
  if (s === 'SELL' || s === 'SHORT') return 'red';
  return 'blue';
}

function sideFromNet(netQty: number): 'BUY' | 'SELL' | 'FLAT' {
  if (netQty > 0) return 'BUY';
  if (netQty < 0) return 'SELL';
  return 'FLAT';
}

export function PositionCfHistoryModal({
  position,
  onClose,
}: {
  position: PositionRow;
  onClose: () => void;
}) {
  const [data, setData] = useState<PositionCfHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    void getPositionCfHistory({
      clientCode: position.clientCode,
      segment: position.segment || position.exchange,
      symbol: position.symbol,
    })
      .then((res) => {
        if (!cancelled) setData(res.data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load CF history');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [position]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const todayOpen = position.todayOpen !== false && position.netQty !== 0;
  const summary = data?.tradeSummary;
  const positionSide =
    summary?.positionSide ||
    (position.netQty < 0 ? 'SHORT' : position.netQty > 0 ? 'LONG' : 'FLAT');
  const openedOn =
    summary?.firstTradeDate ||
    (data?.entries?.length ? data.entries[data.entries.length - 1]?.closeDate : null) ||
    '—';
  const buyQty = summary?.buyQty ?? position.buyQty ?? 0;
  const sellQty = summary?.sellQty ?? position.sellQty ?? 0;
  const buyAvg = summary?.buyAvg ?? position.buyAvg ?? 0;
  const sellAvg = summary?.sellAvg ?? position.sellAvg ?? 0;
  const trades = data?.trades || [];

  /** Latest trade date on/before the CF close (the session that was charged). */
  const tradeDateForClose = (closeDate: string | null) => {
    if (!trades.length) return openedOn !== '—' ? openedOn : '—';
    if (!closeDate) {
      return trades[trades.length - 1]?.tradeDate || openedOn;
    }
    const onOrBefore = trades.filter((t) => t.tradeDate && t.tradeDate <= closeDate);
    if (onOrBefore.length) return onOrBefore[onOrBefore.length - 1]!.tradeDate;
    return trades[0]?.tradeDate || openedOn;
  };

  return (
    <div className="ui-modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="ui-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Position detail"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ui-modal-header">
          <div>
            <h2>Position detail</h2>
            <p className="ui-muted" style={{ margin: '0.25rem 0 0' }}>
              {position.clientCode} · {position.segment || position.exchange} · {position.symbol}
            </p>
          </div>
          <Button variant="ghost" icon={<X size={16} />} onClick={onClose} aria-label="Close">
            Close
          </Button>
        </div>

        <div className="ui-modal-body">
          <div className="ui-form-grid" style={{ marginBottom: '1rem' }}>
            <div className="ui-card" style={{ padding: '0.75rem 1rem' }}>
              <div className="ui-muted">Opened on</div>
              <strong>{openedOn}</strong>
            </div>
            <div className="ui-card" style={{ padding: '0.75rem 1rem' }}>
              <div className="ui-muted">Side</div>
              <strong>
                <Badge tone={sideTone(positionSide)}>{positionSide}</Badge>
              </strong>
            </div>
            <div className="ui-card" style={{ padding: '0.75rem 1rem' }}>
              <div className="ui-muted">Buy qty / avg</div>
              <strong>
                {buyQty} @ {buyAvg}
              </strong>
            </div>
            <div className="ui-card" style={{ padding: '0.75rem 1rem' }}>
              <div className="ui-muted">Sell qty / avg</div>
              <strong>
                {sellQty} @ {sellAvg}
              </strong>
            </div>
            <div className="ui-card" style={{ padding: '0.75rem 1rem' }}>
              <div className="ui-muted">Net qty</div>
              <strong>{summary?.netQty ?? position.netQty}</strong>
            </div>
            <div className="ui-card" style={{ padding: '0.75rem 1rem' }}>
              <div className="ui-muted">CF days / brok / interest</div>
              <strong>
                {data?.cfDays ?? position.cfDays ?? 0} · {data?.totalOurBrokerage ?? position.cfBrokerage ?? 0} ·{' '}
                {data?.totalInterest ?? position.cfInterest ?? 0}
              </strong>
            </div>
            <div className="ui-card" style={{ padding: '0.75rem 1rem' }}>
              <div className="ui-muted">Status</div>
              <strong>
                {todayOpen ? <Badge tone="blue">Open today</Badge> : <Badge>Closed</Badge>}
              </strong>
            </div>
          </div>

          {loading ? (
            <p className="ui-muted">Loading…</p>
          ) : error ? (
            <p className="ui-muted" role="alert">
              {error}
            </p>
          ) : (
            <>
              <h3 className="ui-section-title">Trades</h3>
              <div className="ui-table-wrap" style={{ marginBottom: '1.25rem' }}>
                <table className="ui-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Trade date</th>
                      <th>Fill time</th>
                      <th>Side</th>
                      <th>Qty</th>
                      <th>Price</th>
                      <th>Value</th>
                      <th>Product</th>
                      <th>Order id</th>
                      <th>Trade brok</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.trades || []).length ? (
                      data!.trades.map((t, idx) => (
                        <tr key={t.id}>
                          <td className="ui-row-no">{idx + 1}</td>
                          <td>{t.tradeDate || '—'}</td>
                          <td>{t.fillTime || '—'}</td>
                          <td>
                            <Badge tone={sideTone(t.side)}>{t.side || '—'}</Badge>
                          </td>
                          <td>{t.qty}</td>
                          <td>{t.price}</td>
                          <td>{t.tradeValue}</td>
                          <td>{t.productType || '—'}</td>
                          <td>{t.orderId || '—'}</td>
                          <td>{t.ourBrokerage}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={10} className="ui-muted" style={{ textAlign: 'center' }}>
                          No synced trades for this symbol — run Sync Angel on Trade Book
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <h3 className="ui-section-title">CF charges</h3>
              <div className="ui-table-wrap">
                <table className="ui-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Trade date</th>
                      <th>Side</th>
                      <th>Buy Qty</th>
                      <th>Sell Qty</th>
                      <th>Net Qty</th>
                      <th>Avg</th>
                      <th>Net Value</th>
                      <th>Close date</th>
                      <th>Charged at</th>
                      <th>CF brokerage</th>
                      <th>Interest</th>
                      <th>Int %</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {todayOpen ? (
                      <tr>
                        <td className="ui-row-no">—</td>
                        <td>{tradeDateForClose(null)}</td>
                        <td>
                          <Badge tone={sideTone(sideFromNet(position.netQty))}>
                            {sideFromNet(position.netQty)}
                          </Badge>
                        </td>
                        <td>{position.buyQty}</td>
                        <td>{position.sellQty}</td>
                        <td>{position.netQty}</td>
                        <td>{position.avgRate}</td>
                        <td>{position.netValue}</td>
                        <td>—</td>
                        <td>—</td>
                        <td>—</td>
                        <td>—</td>
                        <td>—</td>
                        <td>
                          <Badge tone="blue">Pending cron</Badge>
                        </td>
                      </tr>
                    ) : null}
                    {(data?.entries || []).map((e, idx) => {
                      const side = sideFromNet(e.netQty);
                      return (
                        <tr key={e.id}>
                          <td className="ui-row-no">{idx + 1}</td>
                          <td>{tradeDateForClose(e.closeDate)}</td>
                          <td>
                            <Badge tone={sideTone(side)}>{side}</Badge>
                          </td>
                          <td>{position.buyQty || buyQty}</td>
                          <td>{position.sellQty || sellQty}</td>
                          <td>{e.netQty}</td>
                          <td>{e.avgRate}</td>
                          <td>{e.netValue}</td>
                          <td>{e.closeDate || '—'}</td>
                          <td>{formatWhen(e.chargedAt)}</td>
                          <td>{e.ourBrokerage}</td>
                          <td>{e.interestAmount}</td>
                          <td>{e.interestPct}%</td>
                          <td>
                            <Badge tone="green">Charged</Badge>
                          </td>
                        </tr>
                      );
                    })}
                    {!todayOpen && !(data?.entries || []).length ? (
                      <tr>
                        <td colSpan={14} className="ui-muted" style={{ textAlign: 'center' }}>
                          No CF charges
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
