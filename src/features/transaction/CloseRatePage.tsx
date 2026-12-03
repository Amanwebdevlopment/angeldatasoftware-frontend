'use client';

import { CircleDollarSign, Save, Upload } from 'lucide-react';
import { segments } from '../../shared/data/mock';
import { Button } from '../../shared/ui/Button';
import { DataTable } from '../../shared/ui/DataTable';
import { Field, Input, Select } from '../../shared/ui/Field';
import { PageHeader } from '../../shared/ui/PageHeader';

const rows = [
  { script: 'RELIANCE', option: '-', closeRate: 2462.3 },
  { script: 'NIFTY', option: '-', closeRate: 24155 },
];

export function CloseRatePage() {
  return (
    <div className="ui-page">
      <PageHeader
        icon={<CircleDollarSign size={20} />}
        title="Manual Close Rate"
        subtitle="Settlement / closing prices"
        actions={
          <>
            <Button variant="secondary" icon={<Upload size={15} />}>
              Upload Bhavcopy
            </Button>
            <Button variant="primary" icon={<Save size={15} />}>
              Save
            </Button>
          </>
        }
      />

      <section className="ui-card">
        <div className="ui-form-grid">
          <Field label="Segment" required>
            <Select defaultValue={segments[0]}>
              {segments.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Valan">
            <Select defaultValue="NOV-26">
              <option value="NOV-26">NOV-26</option>
            </Select>
          </Field>
          <Field label="Date" required>
            <Input type="date" />
          </Field>
          <Field label="Script" required>
            <Input placeholder="Script" />
          </Field>
          <Field label="Option">
            <Input placeholder="Optional" />
          </Field>
          <Field label="Close Rate" required>
            <Input defaultValue="0" />
          </Field>
        </div>
      </section>

      <DataTable
        rows={rows}
        columns={[
          { key: 'script', header: 'Script Name', render: (r) => r.script },
          { key: 'option', header: 'Option', render: (r) => r.option },
          { key: 'rate', header: 'Close Rate', render: (r) => r.closeRate },
        ]}
      />
    </div>
  );
}
