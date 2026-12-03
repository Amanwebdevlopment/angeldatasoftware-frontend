'use client';

import { ListOrdered, Save, Trash2 } from 'lucide-react';
import { sampleTrades, segments } from '../../shared/data/mock';
import { Badge } from '../../shared/ui/Badge';
import { Button } from '../../shared/ui/Button';
import { DataTable } from '../../shared/ui/DataTable';
import { Field, Input, Select } from '../../shared/ui/Field';
import { PageHeader } from '../../shared/ui/PageHeader';

export function TradeEntryPage() {
  return (
    <div className="ui-page">
      <PageHeader
        icon={<ListOrdered size={20} />}
        title="Trade Entry"
        subtitle="Manual trade punching"
        actions={
          <>
            <Button variant="danger" icon={<Trash2 size={15} />}>
              Delete Bulk
            </Button>
            <Button variant="primary" icon={<Save size={15} />}>
              Save
            </Button>
          </>
        }
      />

      <section className="ui-card">
        <div className="ui-form-grid">
          <Field label="Date" required>
            <Input type="date" defaultValue="2026-11-30" />
          </Field>
          <Field label="Valan" required>
            <Select defaultValue="NOV-26">
              <option value="NOV-26">NOV-26</option>
              <option value="OCT-26">OCT-26</option>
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
          <Field label="Trade Type">
            <Select defaultValue="NRM">
              <option value="NRM">NRM</option>
              <option value="BF">BF</option>
              <option value="CF">CF</option>
            </Select>
          </Field>
          <Field label="Buy/Sell" required>
            <Select defaultValue="BUY">
              <option value="BUY">BUY</option>
              <option value="SELL">SELL</option>
            </Select>
          </Field>
          <Field label="Script" required>
            <Input placeholder="RELIANCE / NIFTY" />
          </Field>
          <Field label="Option">
            <Input placeholder="CE/PE if OPT" />
          </Field>
          <Field label="Lot">
            <Input defaultValue="1" />
          </Field>
          <Field label="Qty" required>
            <Input defaultValue="50" />
          </Field>
          <Field label="Rate" required>
            <Input defaultValue="0" />
          </Field>
          <Field label="Client" required>
            <Select defaultValue="ANJU">
              <option value="ANJU">ANJU</option>
              <option value="ARP">ARP</option>
            </Select>
          </Field>
          <Field label="Broker">
            <Select defaultValue="">
              <option value="">None</option>
              <option value="PER">PER</option>
            </Select>
          </Field>
        </div>
      </section>

      <DataTable
        rows={sampleTrades}
        columns={[
          { key: 'time', header: 'Time', render: (r) => r.time },
          { key: 'segment', header: 'Segment', render: (r) => r.segment },
          { key: 'script', header: 'Script', render: (r) => r.script },
          {
            key: 'side',
            header: 'Side',
            render: (r) => <Badge tone={r.side === 'BUY' ? 'blue' : 'red'}>{r.side}</Badge>,
          },
          { key: 'client', header: 'Customer', render: (r) => r.client },
          { key: 'qty', header: 'Qty', render: (r) => r.qty },
          { key: 'lot', header: 'Lot', render: (r) => r.lot },
          { key: 'rate', header: 'Rate', render: (r) => r.rate },
          { key: 'type', header: 'Type', render: (r) => r.type },
          { key: 'user', header: 'User', render: (r) => r.user },
        ]}
      />
    </div>
  );
}
