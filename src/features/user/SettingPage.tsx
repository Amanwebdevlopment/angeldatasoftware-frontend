'use client';

import { Save, Settings2, ShieldCheck } from 'lucide-react';
import { segments } from '../../shared/data/mock';
import { Button } from '../../shared/ui/Button';
import { Field, Input, Select } from '../../shared/ui/Field';
import { PageHeader } from '../../shared/ui/PageHeader';

export function SettingPage() {
  return (
    <div className="ui-page">
      <PageHeader
        icon={<Settings2 size={20} />}
        title="Setting"
        subtitle="Default segment and 2FA"
        actions={
          <Button variant="primary" icon={<Save size={15} />}>
            Update
          </Button>
        }
      />

      <section className="ui-card">
        <h2 className="ui-section-title">Preferences</h2>
        <div className="ui-form-grid">
          <Field label="Default Segment">
            <Select defaultValue={segments[0]}>
              {segments.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </Field>
        </div>
      </section>

      <section className="ui-card">
        <h2 className="ui-section-title">Two Factor Auth</h2>
        <div className="ui-form-grid">
          <Field label="Current Password">
            <Input type="password" />
          </Field>
          <Field label="TOTP Code">
            <Input placeholder="6 digit code" />
          </Field>
        </div>
        <div className="ui-actions" style={{ marginTop: '0.85rem' }}>
          <Button variant="secondary" icon={<ShieldCheck size={15} />}>
            Enable 2FA
          </Button>
        </div>
      </section>
    </div>
  );
}
