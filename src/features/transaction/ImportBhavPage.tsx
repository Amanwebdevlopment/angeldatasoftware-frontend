'use client';

import { Import, Upload } from 'lucide-react';
import { segments } from '../../shared/data/mock';
import { Button } from '../../shared/ui/Button';
import { Field, Input, Select } from '../../shared/ui/Field';
import { PageHeader } from '../../shared/ui/PageHeader';

export function ImportBhavPage() {
  return (
    <div className="ui-page">
      <PageHeader
        icon={<Import size={20} />}
        title="Import Bhav Copy"
        subtitle="Upload exchange bhav-copy file"
        actions={
          <Button variant="primary" icon={<Upload size={15} />}>
            Submit
          </Button>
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
          <Field label="Bhav Date" required>
            <Input type="date" />
          </Field>
          <Field label="File" required>
            <Input type="file" />
          </Field>
        </div>
      </section>
    </div>
  );
}
