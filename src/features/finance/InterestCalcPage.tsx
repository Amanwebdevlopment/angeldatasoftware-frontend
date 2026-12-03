'use client';

import { Calculator, Play, Save } from 'lucide-react';
import { Button } from '../../shared/ui/Button';
import { DataTable } from '../../shared/ui/DataTable';
import { Field, Input, Select } from '../../shared/ui/Field';
import { PageHeader } from '../../shared/ui/PageHeader';

const rows = [
  { account: 'ANJU', days: 12, balance: 50000, interest: 246 },
  { account: 'ARP', days: 8, balance: 20000, interest: 66 },
];

export function InterestCalcPage() {
  return (
    <div className="ui-page">
      <PageHeader
        icon={<Calculator size={20} />}
        title="Interest Calculation"
        subtitle="Calculate and post ledger interest"
        actions={
          <>
            <Button variant="secondary" icon={<Play size={15} />}>
              Calculate
            </Button>
            <Button variant="primary" icon={<Save size={15} />}>
              Save
            </Button>
          </>
        }
      />

      <section className="ui-card">
        <div className="ui-form-grid">
          <Field label="From Date" required>
            <Input type="date" />
          </Field>
          <Field label="To Date" required>
            <Input type="date" />
          </Field>
          <Field label="Entry Date" required>
            <Input type="date" />
          </Field>
          <Field label="Credit Account" required>
            <Select defaultValue="INT">
              <option value="INT">INTREST</option>
            </Select>
          </Field>
          <Field label="Calc From">
            <Select defaultValue="ledger">
              <option value="ledger">Ledger Debit Balance</option>
              <option value="position">Position</option>
            </Select>
          </Field>
        </div>
      </section>

      <DataTable
        rows={rows}
        columns={[
          { key: 'account', header: 'Account', render: (r) => r.account },
          { key: 'days', header: 'Days', render: (r) => r.days },
          { key: 'balance', header: 'Balance', render: (r) => r.balance },
          { key: 'interest', header: 'Interest', render: (r) => r.interest },
        ]}
      />
    </div>
  );
}
