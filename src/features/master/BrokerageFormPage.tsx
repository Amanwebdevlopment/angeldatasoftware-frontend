'use client';

import { useRouter } from 'next/navigation';
import { Percent, Save, X } from 'lucide-react';
import { segments } from '../../shared/data/mock';
import { Button } from '../../shared/ui/Button';
import { Field, Input, Select } from '../../shared/ui/Field';
import { PageHeader } from '../../shared/ui/PageHeader';

export function BrokerageFormPage() {
  const router = useRouter();

  return (
    <div className="ui-page">
      <PageHeader
        icon={<Percent size={20} />}
        title="Add Brokerage"
        subtitle="Fix / % rates for client and sub-broker"
        actions={
          <>
            <Button variant="secondary" icon={<X size={15} />} onClick={() => router.push('/master/brokerage')}>
              Cancel
            </Button>
            <Button variant="primary" icon={<Save size={15} />} onClick={() => router.push('/master/brokerage')}>
              Save
            </Button>
          </>
        }
      />

      <section className="ui-card">
        <div className="ui-form-grid">
          <Field label="Account Name" required>
            <Select defaultValue="">
              <option value="">Select account</option>
              <option value="ANJU">ANJU</option>
              <option value="ARP">ARP</option>
            </Select>
          </Field>
          <Field label="Segment" required>
            <Select defaultValue={segments[0]}>
              {segments.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Option">
            <Select defaultValue="PERCENT">
              <option value="PERCENT">%(Wise)</option>
              <option value="FIX">Fix</option>
            </Select>
          </Field>
          <Field label="Script Wise">
            <Select defaultValue="0">
              <option value="0">No</option>
              <option value="1">Yes</option>
            </Select>
          </Field>
          <Field label="% Intraday">
            <Input defaultValue="0" />
          </Field>
          <Field label="% Delivery">
            <Input defaultValue="0" />
          </Field>
          <Field label="Fix Intraday">
            <Input defaultValue="0" />
          </Field>
          <Field label="Fix Delivery">
            <Input defaultValue="0" />
          </Field>
          <Field label="Minimum %">
            <Input defaultValue="0" />
          </Field>
          <Field label="Minimum Rate">
            <Input defaultValue="0" />
          </Field>
          <Field label="SB % Intraday">
            <Input defaultValue="0" />
          </Field>
          <Field label="SB % Delivery">
            <Input defaultValue="0" />
          </Field>
        </div>
      </section>
    </div>
  );
}
