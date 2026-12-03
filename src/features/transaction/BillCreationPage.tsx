'use client';

import { FileSpreadsheet, RotateCcw, Play } from 'lucide-react';
import { segments } from '../../shared/data/mock';
import { Button } from '../../shared/ui/Button';
import { DataTable } from '../../shared/ui/DataTable';
import { Field, Input, Select } from '../../shared/ui/Field';
import { PageHeader } from '../../shared/ui/PageHeader';

const billPreview = [
  { client: 'ANJU', debit: 1200, credit: 0 },
  { client: 'ARP', debit: 0, credit: 850 },
];

export function BillCreationPage() {
  return (
    <div className="ui-page">
      <PageHeader
        icon={<FileSpreadsheet size={20} />}
        title="Bill Creation"
        subtitle="Generate / revert settlement bill"
        actions={
          <>
            <Button variant="danger" icon={<RotateCcw size={15} />}>
              Revert Bill
            </Button>
            <Button variant="primary" icon={<Play size={15} />}>
              Generate Bill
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
          <Field label="CF Valan" required>
            <Select defaultValue="OCT-26">
              <option value="OCT-26">OCT-26</option>
            </Select>
          </Field>
          <Field label="CF Date" required>
            <Input type="date" />
          </Field>
          <Field label="BF Valan" required>
            <Select defaultValue="NOV-26">
              <option value="NOV-26">NOV-26</option>
            </Select>
          </Field>
          <Field label="BF Date" required>
            <Input type="date" />
          </Field>
          <Field label="Source Rate" required>
            <Select defaultValue="BHAVCOPY">
              <option value="BHAVCOPY">Bhav Copy</option>
              <option value="LTP">LTP</option>
              <option value="MANUAL">Manual</option>
              <option value="MD">MD Bhav Copy</option>
              <option value="NOCFBF">NOCFBF</option>
            </Select>
          </Field>
          <Field label="Generate For">
            <Select defaultValue="ALL">
              <option value="ALL">All Clients</option>
              <option value="SINGLE">Single Client</option>
            </Select>
          </Field>
          <Field label="Customer">
            <Select defaultValue="">
              <option value="">All</option>
              <option value="ANJU">ANJU</option>
            </Select>
          </Field>
          <Field label="Refresh Brok & Sharing">
            <Select defaultValue="0">
              <option value="0">No</option>
              <option value="1">Yes</option>
            </Select>
          </Field>
        </div>
      </section>

      <DataTable
        rows={billPreview}
        columns={[
          { key: 'client', header: 'Client', render: (r) => r.client },
          { key: 'debit', header: 'Debit Amount', render: (r) => r.debit },
          { key: 'credit', header: 'Credit Amount', render: (r) => r.credit },
        ]}
      />
    </div>
  );
}
