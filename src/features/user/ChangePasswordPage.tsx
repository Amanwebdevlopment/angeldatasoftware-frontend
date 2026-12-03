'use client';

import { KeyRound, Save } from 'lucide-react';
import { Button } from '../../shared/ui/Button';
import { Field, Input } from '../../shared/ui/Field';
import { PageHeader } from '../../shared/ui/PageHeader';

export function ChangePasswordPage() {
  return (
    <div className="ui-page">
      <PageHeader
        icon={<KeyRound size={20} />}
        title="Change Password"
        subtitle="Update login password"
        actions={
          <Button variant="primary" icon={<Save size={15} />}>
            Update
          </Button>
        }
      />

      <section className="ui-card" style={{ maxWidth: 480 }}>
        <div className="ui-form-grid" style={{ gridTemplateColumns: '1fr' }}>
          <Field label="Old Password" required>
            <Input type="password" />
          </Field>
          <Field label="New Password" required>
            <Input type="password" />
          </Field>
          <Field label="Confirm Password" required>
            <Input type="password" />
          </Field>
        </div>
      </section>
    </div>
  );
}
