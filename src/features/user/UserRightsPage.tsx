'use client';

import { Save, Shield } from 'lucide-react';
import { Button } from '../../shared/ui/Button';
import { DataTable } from '../../shared/ui/DataTable';
import { Field, Select } from '../../shared/ui/Field';
import { PageHeader } from '../../shared/ui/PageHeader';

const rights = [
  { menu: 'Home', save: true, update: true, del: false },
  { menu: 'Trade Book', save: true, update: true, del: true },
  { menu: 'Cpanel', save: false, update: true, del: false },
];

export function UserRightsPage() {
  return (
    <div className="ui-page">
      <PageHeader
        icon={<Shield size={20} />}
        title="User Rights"
        subtitle="Menu permission matrix"
        actions={
          <Button variant="primary" icon={<Save size={15} />}>
            Save Rights
          </Button>
        }
      />

      <section className="ui-card">
        <div className="ui-filters">
          <Field label="User">
            <Select defaultValue="Admin">
              <option>Admin</option>
              <option>dealer1</option>
            </Select>
          </Field>
          <div className="ui-actions" style={{ alignItems: 'end' }}>
            <Button variant="secondary">Get Rights</Button>
          </div>
        </div>
      </section>

      <DataTable
        rows={rights}
        columns={[
          { key: 'menu', header: 'Menu Name', render: (r) => r.menu },
          {
            key: 'save',
            header: 'Is Save',
            render: (r) => <input type="checkbox" defaultChecked={r.save} />,
          },
          {
            key: 'update',
            header: 'Is Update',
            render: (r) => <input type="checkbox" defaultChecked={r.update} />,
          },
          {
            key: 'del',
            header: 'Is Delete',
            render: (r) => <input type="checkbox" defaultChecked={r.del} />,
          },
        ]}
      />
    </div>
  );
}
