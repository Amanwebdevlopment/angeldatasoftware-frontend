'use client';

import { useRouter } from 'next/navigation';
import { CalendarRange, Save, X } from 'lucide-react';
import { Button } from '../../shared/ui/Button';
import { Field, Input, Select } from '../../shared/ui/Field';
import { PageHeader } from '../../shared/ui/PageHeader';

export function ValanFormPage() {
  const router = useRouter();

  return (
    <div className="ui-page">
      <PageHeader
        icon={<CalendarRange size={20} />}
        title="Add Valan"
        subtitle="Create settlement window"
        actions={
          <>
            <Button variant="secondary" icon={<X size={15} />} onClick={() => router.push('/master/valan')}>
              Cancel
            </Button>
            <Button variant="primary" icon={<Save size={15} />} onClick={() => router.push('/master/valan')}>
              Save
            </Button>
          </>
        }
      />

      <section className="ui-card">
        <div className="ui-form-grid">
          <Field label="Valan Name" required>
            <Input placeholder="NOV-26" />
          </Field>
          <Field label="Segments" required>
            <Select defaultValue="NSECASH">
              <option value="NSECASH">NSECASH</option>
              <option value="NSEFUT">NSEFUT</option>
              <option value="NSEOPT">NSEOPT</option>
            </Select>
          </Field>
          <Field label="Start Date" required>
            <Input type="date" />
          </Field>
          <Field label="End Date" required>
            <Input type="date" />
          </Field>
          <Field label="Daily Billing" required>
            <Select defaultValue="Yes">
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </Select>
          </Field>
          <Field label="Status" required>
            <Select defaultValue="Open">
              <option value="Open">Open</option>
              <option value="Close">Close</option>
            </Select>
          </Field>
        </div>
      </section>
    </div>
  );
}
