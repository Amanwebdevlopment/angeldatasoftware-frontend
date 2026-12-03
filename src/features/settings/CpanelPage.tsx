'use client';

import { useCallback, useEffect, useState } from 'react';
import { Save, SlidersHorizontal } from 'lucide-react';
import { Button } from '../../shared/ui/Button';
import { Field, Input, Select } from '../../shared/ui/Field';
import { PageHeader } from '../../shared/ui/PageHeader';
import { useAuth } from '@/features/auth/AuthContext';
import {
  getMemberSettings,
  updateMemberSettings,
  type MemberSettings,
} from '@/features/carryForward/carryForwardApi';

const SEGMENT_OPTIONS = [
  'NSECASH',
  'BSECASH',
  'NSEFUT',
  'NSEOPT',
  'BFO',
  'MCXFUT',
  'MCXOPT',
];

export function CpanelPage() {
  const { isDemo } = useAuth();
  const [settings, setSettings] = useState<MemberSettings | null>(null);
  const [cronEnabled, setCronEnabled] = useState('1');
  const [cronTime, setCronTime] = useState('00:00');
  const [segments, setSegments] = useState<string[]>(SEGMENT_OPTIONS);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    if (isDemo) {
      setError('Demo mode: login with Admin to edit cron settings.');
      return;
    }
    setError('');
    try {
      const res = await getMemberSettings();
      setSettings(res.data);
      setCronEnabled(res.data.carryForwardCronEnabled ? '1' : '0');
      setCronTime(res.data.carryForwardCronTime || '00:00');
      setSegments(
        res.data.carryForwardSegments?.length
          ? res.data.carryForwardSegments
          : SEGMENT_OPTIONS,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load settings');
    }
  }, [isDemo]);

  useEffect(() => {
    void load();
  }, [load]);

  function toggleSegment(seg: string) {
    setSegments((prev) =>
      prev.includes(seg) ? prev.filter((s) => s !== seg) : [...prev, seg],
    );
  }

  async function onSave() {
    if (isDemo) return;
    setSaving(true);
    setMsg('');
    setError('');
    try {
      const res = await updateMemberSettings({
        carryForwardCronEnabled: cronEnabled === '1',
        carryForwardCronTime: cronTime,
        carryForwardSegments: segments,
      });
      setSettings(res.data);
      setMsg(`Saved. CF cron ${res.data.carryForwardCronEnabled ? 'ON' : 'OFF'} at ${res.data.carryForwardCronTime} IST`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="ui-page">
      <PageHeader
        icon={<SlidersHorizontal size={20} />}
        title="Cpanel"
        subtitle="Carry-forward cron time (IST) after segment close"
        actions={
          <Button
            variant="primary"
            icon={<Save size={15} />}
            onClick={() => void onSave()}
            disabled={saving || isDemo}
          >
            {saving ? 'Saving…' : 'Update'}
          </Button>
        }
      />

      <section className="ui-card">
        <h2 className="ui-section-title">Carry-forward cron</h2>
        <p className="ui-muted">
          Runs once overnight (default 12:00 AM IST). Open CF positions are fetched from Angel, then
          CF brokerage and overnight interest are charged for positions held into the next day.
          Same-day opens do not get overnight interest until the next midnight run.
        </p>
        <div className="ui-form-grid">
          <Field label="Cron Enabled">
            <Select value={cronEnabled} onChange={(e) => setCronEnabled(e.target.value)}>
              <option value="1">Yes</option>
              <option value="0">No</option>
            </Select>
          </Field>
          <Field label="Cron Time (IST)" required>
            <Input
              type="time"
              value={cronTime}
              onChange={(e) => setCronTime(e.target.value)}
            />
          </Field>
        </div>
        <div style={{ marginTop: 12 }}>
          <p className="ui-muted" style={{ marginBottom: 8 }}>
            Segments to include
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {SEGMENT_OPTIONS.map((seg) => (
              <label key={seg} style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                <input
                  type="checkbox"
                  checked={segments.includes(seg)}
                  onChange={() => toggleSegment(seg)}
                />
                {seg}
              </label>
            ))}
          </div>
        </div>
        {settings ? (
          <p className="ui-muted" style={{ marginTop: 12 }}>
            Last run: {settings.lastCarryForwardRunAt || '—'} · Status:{' '}
            {settings.lastCarryForwardRunStatus}
            {settings.lastCarryForwardRunError
              ? ` · ${settings.lastCarryForwardRunError}`
              : ''}
          </p>
        ) : null}
        {msg ? <p className="ui-muted">{msg}</p> : null}
        {error ? (
          <p className="ui-muted" role="alert">
            {error}
          </p>
        ) : null}
      </section>
    </div>
  );
}
