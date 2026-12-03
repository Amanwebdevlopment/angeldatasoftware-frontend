'use client';

import { Plus, Save, Wallet } from 'lucide-react';
import { sampleFinance } from '../../shared/data/mock';
import { Button } from '../../shared/ui/Button';
import { DataTable } from '../../shared/ui/DataTable';
import { Field, Input, Select, Textarea } from '../../shared/ui/Field';
import { PageHeader } from '../../shared/ui/PageHeader';

type Props = {
  module: 'cash' | 'bank' | 'jv';
};

const titles = {
  cash: 'Cash Entry',
  bank: 'Bank Entry',
  jv: 'JV Entry',
};

export function FinanceEntryPage({ module }: Props) {
  const filtered = sampleFinance.filter((r) =>
    module === 'cash' ? r.type.includes('Cash') : module === 'bank' ? r.type.includes('Bank') : true,
  );

  return (
    <div className="ui-page">
      <PageHeader
        icon={<Wallet size={20} />}
        title={titles[module]}
        subtitle="Finance voucher entry"
        actions={
          <Button variant="primary" icon={<Save size={15} />}>
            Save
          </Button>
        }
      />

      <section className="ui-card">
        <div className="ui-form-grid">
          <Field label="Entry Date" required>
            <Input type="date" />
          </Field>
          {module !== 'jv' ? (
            <Field label="Entry Type" required>
              <Select defaultValue={module === 'cash' ? 'Cash In' : 'Bank In'}>
                {module === 'cash' ? (
                  <>
                    <option>Cash In</option>
                    <option>Cash Out</option>
                  </>
                ) : (
                  <>
                    <option>Bank In</option>
                    <option>Bank Out</option>
                  </>
                )}
              </Select>
            </Field>
          ) : null}
          <Field label="Book" required>
            <Select defaultValue={module === 'bank' ? 'HDFC' : 'CASH'}>
              <option value="CASH">CASH</option>
              <option value="HDFC">HDFC</option>
            </Select>
          </Field>
          {module === 'jv' ? (
            <>
              <Field label="Debit Account" required>
                <Select defaultValue="ANJU">
                  <option>ANJU</option>
                  <option>ARP</option>
                </Select>
              </Field>
              <Field label="Credit Account" required>
                <Select defaultValue="BRO">
                  <option>BRO</option>
                  <option>INT</option>
                </Select>
              </Field>
            </>
          ) : (
            <Field label="Customer / Account" required>
              <Select defaultValue="ANJU">
                <option>ANJU</option>
                <option>ARP</option>
              </Select>
            </Field>
          )}
          <Field label="Amount" required>
            <Input defaultValue="0" />
          </Field>
          <Field label="Remark">
            <Textarea />
          </Field>
          <Field label="Start Date">
            <Input type="date" />
          </Field>
          <Field label="End Date">
            <Input type="date" />
          </Field>
        </div>
        <div className="ui-actions" style={{ marginTop: '0.85rem' }}>
          <Button variant="secondary" icon={<Plus size={15} />}>
            Filter List
          </Button>
        </div>
      </section>

      <DataTable
        rows={filtered.length ? filtered : sampleFinance}
        columns={[
          { key: 'date', header: 'Date', render: (r) => r.date },
          { key: 'type', header: 'Type', render: (r) => r.type },
          { key: 'book', header: 'Book Name', render: (r) => r.book },
          { key: 'client', header: 'Client Name', render: (r) => r.client },
          { key: 'debit', header: 'Debit Account', render: (r) => r.debit },
          { key: 'credit', header: 'Credit Account', render: (r) => r.credit },
          { key: 'amount', header: 'Amount', render: (r) => r.amount },
          { key: 'remark', header: 'Remark', render: (r) => r.remark },
        ]}
      />
    </div>
  );
}
