'use client';

import { Upload, Wand2 } from 'lucide-react';
import { Button } from '../../shared/ui/Button';
import { Field, Input, Select } from '../../shared/ui/Field';
import { PageHeader } from '../../shared/ui/PageHeader';

export function TradeWizardPage() {
  return (
    <div className="ui-page">
      <PageHeader
        icon={<Wand2 size={20} />}
        title="Trade Wizard"
        subtitle="Import trades from broker/exchange file"
        actions={
          <Button variant="primary" icon={<Upload size={15} />}>
            Submit
          </Button>
        }
      />

      <section className="ui-card">
        <div className="ui-form-grid">
          <Field label="Valan" required>
            <Select defaultValue="NOV-26">
              <option value="NOV-26">NOV-26</option>
            </Select>
          </Field>
          <Field label="File Type" required>
            <Select defaultValue="CSV">
              <option value="CSV">CSV</option>
              <option value="TXT">TXT</option>
              <option value="XLS">XLS</option>
            </Select>
          </Field>
          <Field label="Broker">
            <Select defaultValue="">
              <option value="">Select</option>
              <option value="PER">PER</option>
            </Select>
          </Field>
          <Field label="Only Broker Import">
            <Select defaultValue="0">
              <option value="0">No</option>
              <option value="1">Yes</option>
            </Select>
          </Field>
          <Field label="File" required>
            <Input type="file" />
          </Field>
        </div>
      </section>
    </div>
  );
}
