'use client';

import { Play, Wrench } from 'lucide-react';
import { segments } from '../../shared/data/mock';
import { Button } from '../../shared/ui/Button';
import { Field, Input, Select } from '../../shared/ui/Field';
import { PageHeader } from '../../shared/ui/PageHeader';

export function TradeUtilityPage() {
  return (
    <div className="ui-page">
      <PageHeader
        icon={<Wrench size={20} />}
        title="Trade Utility"
        subtitle="Refresh brokerage, close expiry, corporate action"
        actions={
          <Button variant="primary" icon={<Play size={15} />}>
            Run Action
          </Button>
        }
      />

      <section className="ui-card">
        <div className="ui-form-grid">
          <Field label="Action" required>
            <Select defaultValue="refreshBrok">
              <option value="refreshBrok">Refresh Brokerage And Sharing</option>
              <option value="refreshShare">Refresh Sharing</option>
              <option value="updateDate">Transfer/Update Date</option>
              <option value="closeExpiry">Close Expiry Trades</option>
              <option value="corp">Corporate Action</option>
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
          <Field label="Valan" required>
            <Select defaultValue="NOV-26">
              <option value="NOV-26">NOV-26</option>
            </Select>
          </Field>
          <Field label="Customer/Broker">
            <Select defaultValue="">
              <option value="">All</option>
              <option value="ANJU">ANJU</option>
            </Select>
          </Field>
          <Field label="Start Date">
            <Input type="date" />
          </Field>
          <Field label="End Date">
            <Input type="date" />
          </Field>
          <Field label="Expiry Date">
            <Input type="date" />
          </Field>
          <Field label="Close Rate Type">
            <Select defaultValue="BHAVCOPY">
              <option value="BHAVCOPY">BhavCopy</option>
              <option value="LTP">LTP</option>
              <option value="MANUAL">Manual</option>
            </Select>
          </Field>
        </div>
      </section>
    </div>
  );
}
