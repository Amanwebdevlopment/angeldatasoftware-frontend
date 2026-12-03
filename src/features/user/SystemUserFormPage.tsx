'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { KeyRound, Percent, Save, Users, X } from 'lucide-react';
import { Button } from '../../shared/ui/Button';
import { Field, Input, Select } from '../../shared/ui/Field';
import { PageHeader } from '../../shared/ui/PageHeader';
import { useAuth } from '@/features/auth/AuthContext';
import { BrokerageRatesEditor } from './BrokerageRatesEditor';
import {
  createSystemUser,
  emptyBrokerageRates,
  getSystemUser,
  updateUserBrokerage,
  type ChargeBy,
  type SegmentBrokerageRate,
} from './usersApi';

function mergeRates(existing?: SegmentBrokerageRate[]): SegmentBrokerageRate[] {
  const base = emptyBrokerageRates();
  if (!existing?.length) return base;
  const map = new Map(existing.map((r) => [r.segment.toUpperCase(), r]));
  return base.map((row) => {
    const hit = map.get(row.segment);
    const chargeBy = (hit?.chargeBy || 'LOT') as ChargeBy;
    return hit
      ? {
          segment: row.segment,
          chargeBy:
            chargeBy === 'QTY' || chargeBy === 'LOT' || chargeBy === 'FIXED' ? chargeBy : 'LOT',
          fixIntraday: Number(hit.fixIntraday) || 0,
          fixDelivery: Number(hit.fixDelivery) || 0,
          pctIntraday: Number(hit.pctIntraday) || 0,
          pctDelivery: Number(hit.pctDelivery) || 0,
          minPct: 0,
          minRate: 0,
          overnightInterestPct: Number(hit.overnightInterestPct) || 0,
        }
      : row;
  });
}

export function SystemUserFormPage() {
  const router = useRouter();
  const params = useParams<{ id?: string }>();
  const editId = typeof params?.id === 'string' && params.id !== 'add' ? params.id : '';
  const isEdit = Boolean(editId);
  const { isDemo } = useAuth();

  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState('');

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [segments, setSegments] = useState('ALL');
  const [clientLimit, setClientLimit] = useState('0');
  const [expiryDate, setExpiryDate] = useState('');
  const [angelClientCode, setAngelClientCode] = useState('');
  const [accountCode, setAccountCode] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [pin, setPin] = useState('');
  const [totpSecret, setTotpSecret] = useState('');

  const [brokerageRates, setBrokerageRates] = useState<SegmentBrokerageRate[]>(emptyBrokerageRates());

  useEffect(() => {
    if (!isEdit || isDemo) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const res = await getSystemUser(editId);
        if (cancelled) return;
        const u = res.data;
        setUsername(u.username);
        setSegments(u.segments || 'ALL');
        setClientLimit(String(u.clientLimit ?? 0));
        setExpiryDate(u.expiryDate || '');
        setAngelClientCode(u.angelClientCode || '');
        setBrokerageRates(mergeRates(u.brokerageRates));
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load user');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [editId, isEdit, isDemo]);

  async function onSave(e?: FormEvent) {
    e?.preventDefault();
    if (isDemo) {
      setError('Demo mode: login with real Admin to create users.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (isEdit) {
        await updateUserBrokerage(editId, brokerageRates);
      } else {
        await createSystemUser({
          username,
          password,
          segments,
          clientLimit: Number(clientLimit) || 0,
          expiryDate,
          angel: {
            clientCode: angelClientCode,
            apiKey,
            pin,
            totpSecret,
            accountCode: accountCode || undefined,
            label: username,
          },
          brokerageRates,
        });
      }
      router.push('/user/system-users');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="ui-page">
      <PageHeader
        icon={<Users size={20} />}
        title={isEdit ? 'Edit System User' : 'Add System User'}
        subtitle={
          isEdit
            ? 'Update segment-wise brokerage for this user'
            : 'Operator + Angel credentials + our segment brokerage'
        }
        actions={
          <>
            <Button
              variant="secondary"
              icon={<X size={15} />}
              onClick={() => router.push('/user/system-users')}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              icon={<Save size={15} />}
              onClick={() => void onSave()}
              disabled={saving || isDemo || loading}
            >
              {saving ? 'Saving…' : 'Save'}
            </Button>
          </>
        }
      />

      {loading ? <p className="ui-muted">Loading…</p> : null}

      <form onSubmit={(e) => void onSave(e)}>
        <section className="ui-card">
          <h2 className="ui-section-title">Login & access</h2>
          <div className="ui-form-grid">
            <Field label="User Name" required>
              <Input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required={!isEdit}
                disabled={isEdit}
                placeholder="Operator login name"
              />
            </Field>
            {!isEdit ? (
              <Field label="Password" required>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Login password"
                />
              </Field>
            ) : null}
            <Field label="Segments">
              <Select
                value={segments}
                onChange={(e) => setSegments(e.target.value)}
                disabled={isEdit}
              >
                <option value="ALL">ALL</option>
                <option value="NSECASH">NSECASH</option>
                <option value="BSECASH">BSECASH</option>
                <option value="NSEFUT">NSEFUT</option>
                <option value="NSEOPT">NSEOPT</option>
                <option value="BFO">BFO</option>
                <option value="MCXFUT">MCXFUT</option>
                <option value="MCXOPT">MCXOPT</option>
              </Select>
            </Field>
            <Field label="Client Limit">
              <Input
                value={clientLimit}
                onChange={(e) => setClientLimit(e.target.value)}
                inputMode="numeric"
                disabled={isEdit}
              />
            </Field>
            <Field label="Expiry Date" required={!isEdit}>
              <Input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                required={!isEdit}
                disabled={isEdit}
              />
            </Field>
          </div>
        </section>

        {!isEdit ? (
          <section className="ui-card" style={{ marginTop: 16 }}>
            <h2 className="ui-section-title">
              <KeyRound size={16} style={{ marginRight: 8, verticalAlign: 'middle' }} />
              Angel SmartAPI (required for trade data)
            </h2>
            <p className="ui-muted">
              Ye credentials se system Angel se is user ka trade book pull karega. SmartAPI app se API
              Key lo; PIN + TOTP secret Angel account ke hain.
            </p>
            <div className="ui-form-grid">
              <Field label="Angel Client Code" required>
                <Input
                  value={angelClientCode}
                  onChange={(e) => setAngelClientCode(e.target.value)}
                  required
                  placeholder="e.g. A12345"
                />
              </Field>
              <Field label="Internal Account Code">
                <Input
                  value={accountCode}
                  onChange={(e) => setAccountCode(e.target.value)}
                  placeholder="Defaults to client code"
                />
              </Field>
              <Field label="SmartAPI Key" required>
                <Input
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  required
                  placeholder="API key from SmartAPI MyApps"
                />
              </Field>
              <Field label="Trading PIN" required>
                <Input
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  required
                  placeholder="Angel PIN"
                />
              </Field>
              <Field label="TOTP Secret" required>
                <Input
                  value={totpSecret}
                  onChange={(e) => setTotpSecret(e.target.value)}
                  required
                  placeholder="Authenticator secret (base32)"
                />
              </Field>
            </div>
          </section>
        ) : (
          <section className="ui-card" style={{ marginTop: 16 }}>
            <h2 className="ui-section-title">
              <KeyRound size={16} style={{ marginRight: 8, verticalAlign: 'middle' }} />
              Linked Angel
            </h2>
            <p className="ui-muted">Client code: {angelClientCode || '—'}</p>
          </section>
        )}

        <section className="ui-card" style={{ marginTop: 16 }}>
          <h2 className="ui-section-title">
            <Percent size={16} style={{ marginRight: 8, verticalAlign: 'middle' }} />
            Your brokerage rates by market
          </h2>
          <p className="ui-muted" style={{ marginTop: 0, marginBottom: 12 }}>
            Per market: brokerage + overnight interest % on position value.
          </p>
          <BrokerageRatesEditor rates={brokerageRates} onChange={setBrokerageRates} />
        </section>

        {error ? (
          <p className="ui-muted" role="alert" style={{ marginTop: 12 }}>
            {error}
          </p>
        ) : null}
      </form>
    </div>
  );
}
