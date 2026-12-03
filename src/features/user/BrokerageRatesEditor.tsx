'use client';

import { useEffect, useState } from 'react';
import { Field, Input, Select } from '../../shared/ui/Field';
import type { SegmentBrokerageRate } from './usersApi';

const SEGMENT_TABS: Array<{ code: string; short: string; label: string }> = [
  { code: 'NSECASH', short: 'NSE Cash', label: 'NSE Equity (Cash)' },
  { code: 'BSECASH', short: 'BSE Cash', label: 'BSE Equity (Cash)' },
  { code: 'NSEFUT', short: 'NSE Fut', label: 'NSE Futures' },
  { code: 'NSEOPT', short: 'NSE Opt', label: 'NSE Options' },
  { code: 'BFO', short: 'BFO', label: 'BSE F&O' },
  { code: 'MCXFUT', short: 'MCX Fut', label: 'MCX Futures' },
  { code: 'MCXOPT', short: 'MCX Opt', label: 'MCX Options' },
];

const CHARGE_OPTIONS: Array<{
  value: SegmentBrokerageRate['chargeBy'];
  label: string;
}> = [
  { value: 'QTY', label: 'Per quantity (₹ / qty)' },
  { value: 'LOT', label: 'Per lot (₹ / lot)' },
  { value: 'FIXED', label: 'Fixed per trade (₹)' },
];

type Props = {
  rates: SegmentBrokerageRate[];
  onChange: (next: SegmentBrokerageRate[]) => void;
};

export function BrokerageRatesEditor({ rates, onChange }: Props) {
  const [active, setActive] = useState(rates[0]?.segment || 'NSECASH');

  useEffect(() => {
    if (!rates.some((r) => r.segment === active) && rates[0]) {
      setActive(rates[0].segment);
    }
  }, [rates, active]);

  function patch(segment: string, patchRow: Partial<SegmentBrokerageRate>) {
    onChange(
      rates.map((row) =>
        row.segment === segment ? { ...row, ...patchRow, minPct: 0, minRate: 0 } : row,
      ),
    );
  }

  const row = rates.find((r) => r.segment === active) || rates[0];
  if (!row) return null;

  const chargeBy =
    row.chargeBy === 'QTY' || row.chargeBy === 'LOT' || row.chargeBy === 'FIXED'
      ? row.chargeBy
      : 'LOT';
  const tabMeta = SEGMENT_TABS.find((t) => t.code === row.segment);
  const rateLabelIntra =
    chargeBy === 'QTY'
      ? 'Intraday (₹ / qty)'
      : chargeBy === 'LOT'
        ? 'Intraday (₹ / lot)'
        : 'Intraday (₹ / trade)';
  const rateLabelDel =
    chargeBy === 'QTY'
      ? 'Delivery / Overnight brokerage (₹ / qty)'
      : chargeBy === 'LOT'
        ? 'Delivery / Overnight brokerage (₹ / lot)'
        : 'Delivery / Overnight brokerage (₹ / trade)';

  const overnightPct = Number(row.overnightInterestPct) || 0;
  const sampleAmount = 100000;
  const sampleInterest = Math.round(((sampleAmount * overnightPct) / 100) * 100) / 100;

  return (
    <div className="brok-tabs">
      <div className="brok-tabs-bar" role="tablist" aria-label="Market segments">
        {SEGMENT_TABS.map((tab) => {
          const rate = rates.find((r) => r.segment === tab.code);
          const selected = row.segment === tab.code;
          return (
            <button
              key={tab.code}
              type="button"
              role="tab"
              aria-selected={selected}
              className={`brok-tab${selected ? ' is-active' : ''}`}
              onClick={() => setActive(tab.code)}
            >
              <span className="brok-tab-title">{tab.short}</span>
              <span className="brok-tab-meta">
                {rate
                  ? `${rate.chargeBy === 'FIXED' ? 'Fix' : rate.chargeBy === 'QTY' ? 'Qty' : 'Lot'} · ₹${rate.fixIntraday}/${rate.fixDelivery} · int ${rate.overnightInterestPct || 0}%`
                  : '—'}
              </span>
            </button>
          );
        })}
      </div>

      <div className="brok-tabs-panel" role="tabpanel">
        <div className="brok-tabs-heading">
          <strong>{tabMeta?.label || row.segment}</strong>
          <span className="ui-muted">({row.segment})</span>
        </div>

        <div className="ui-form-grid">
          <Field label="Charge by">
            <Select
              value={chargeBy}
              onChange={(e) =>
                patch(row.segment, {
                  chargeBy: e.target.value as SegmentBrokerageRate['chargeBy'],
                })
              }
            >
              {CHARGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={rateLabelIntra}>
            <Input
              value={String(row.fixIntraday)}
              onChange={(e) => patch(row.segment, { fixIntraday: Number(e.target.value) || 0 })}
              inputMode="decimal"
              placeholder="0"
            />
          </Field>
          <Field label={rateLabelDel}>
            <Input
              value={String(row.fixDelivery)}
              onChange={(e) => patch(row.segment, { fixDelivery: Number(e.target.value) || 0 })}
              inputMode="decimal"
              placeholder="0"
            />
          </Field>
          <Field label="Overnight interest % (on position value)">
            <Input
              value={String(row.overnightInterestPct ?? 0)}
              onChange={(e) =>
                patch(row.segment, { overnightInterestPct: Number(e.target.value) || 0 })
              }
              inputMode="decimal"
              placeholder="0"
            />
          </Field>
        </div>

        <p className="ui-muted" style={{ marginTop: 12 }}>
          Overnight interest formula: |position value| × (interest % ÷ 100).
          {overnightPct > 0
            ? ` Example: ₹${sampleAmount.toLocaleString('en-IN')} × ${overnightPct}% = ₹${sampleInterest}.`
            : ' Set % above to charge interest when positions are carried overnight.'}
        </p>
      </div>
    </div>
  );
}
