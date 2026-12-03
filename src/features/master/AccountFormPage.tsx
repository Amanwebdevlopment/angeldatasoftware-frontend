'use client';

import { useParams, useRouter } from 'next/navigation';
import { Save, Users, X } from 'lucide-react';
import { sampleAccounts } from '../../shared/data/mock';
import { Button } from '../../shared/ui/Button';
import { Field, Input, Select, Textarea } from '../../shared/ui/Field';
import { PageHeader } from '../../shared/ui/PageHeader';

export function AccountFormPage() {
  const params = useParams();
  const id = typeof params.id === 'string' ? params.id : undefined;
  const router = useRouter();
  const existing = sampleAccounts.find((a) => a.code === id);
  const isEdit = Boolean(existing);

  return (
    <div className="ui-page">
      <PageHeader
        icon={<Users size={20} />}
        title={isEdit ? 'Edit Account' : 'Add Account'}
        subtitle="Basic + sharing information"
        actions={
          <>
            <Button variant="secondary" icon={<X size={15} />} onClick={() => router.push('/master/accounts')}>
              Cancel
            </Button>
            <Button variant="primary" icon={<Save size={15} />} onClick={() => router.push('/master/accounts')}>
              Save
            </Button>
          </>
        }
      />

      <section className="ui-card">
        <h2 className="ui-section-title">Basic Information</h2>
        <div className="ui-form-grid">
          <Field label="Account Name" required>
            <Input defaultValue={existing?.name || ''} placeholder="Account name" />
          </Field>
          <Field label="Account Type" required>
            <Select defaultValue={existing?.head === 'SUBBROKER' ? '208' : '205'}>
              <option value="205">CUSTOMER</option>
              <option value="208">SUBBROKER</option>
            </Select>
          </Field>
          <Field label="Account Code" required>
            <Input defaultValue={existing?.code || ''} placeholder="Code" />
          </Field>
          <Field label="Opening Balance">
            <Input defaultValue="0" />
          </Field>
          <Field label="Opening Balance Type">
            <Select defaultValue="CREDIT">
              <option value="DEBIT">Debit</option>
              <option value="CREDIT">Credit</option>
            </Select>
          </Field>
          <Field label="Agent/Sub Broker">
            <Select defaultValue={existing?.subBroker === '-' ? '' : existing?.subBroker || ''}>
              <option value="">Select</option>
              <option value="PER">PERSENT</option>
            </Select>
          </Field>
          <Field label="Brokerage Sharing %">
            <Input defaultValue="0" />
          </Field>
          <Field label="PNL Net Sharing %">
            <Input defaultValue="0" />
          </Field>
          <Field label="PNL Gross Sharing %">
            <Input defaultValue="0" />
          </Field>
        </div>
      </section>

      <section className="ui-card">
        <h2 className="ui-section-title">Additional Information</h2>
        <div className="ui-form-grid">
          <Field label="Mobile No.">
            <Input defaultValue={existing?.mobile || ''} />
          </Field>
          <Field label="Email">
            <Input defaultValue={existing?.email || ''} />
          </Field>
          <Field label="Ledger Interest">
            <Input defaultValue="0" />
          </Field>
          <Field label="Address">
            <Input />
          </Field>
          <Field label="Remark">
            <Textarea />
          </Field>
        </div>
      </section>
    </div>
  );
}
