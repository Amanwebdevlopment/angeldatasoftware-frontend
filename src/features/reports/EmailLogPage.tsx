'use client';

import { useMemo, useState } from 'react';
import { Eye, Mail } from 'lucide-react';
import { Button } from '@/shared/ui/Button';
import { DataTable } from '@/shared/ui/DataTable';
import { Field, Input, Select } from '@/shared/ui/Field';
import { PageHeader } from '@/shared/ui/PageHeader';
import { monthStartIST, todayIST } from './reportUtils';

type EmailLogRow = {
  id: string;
  sentAt: string;
  reportName: string;
  clientCode: string;
  toEmail: string;
  status: string;
};

/** Email sending is not wired yet — page stays usable with empty, filterable log. */
export function EmailLogPage() {
  const [reportName, setReportName] = useState('');
  const [from, setFrom] = useState(monthStartIST());
  const [to, setTo] = useState(todayIST());
  const [searched, setSearched] = useState(false);
  const [rows] = useState<EmailLogRow[]>([]);

  const filtered = useMemo(() => {
    if (!searched) return [];
    return rows.filter((r) => {
      if (reportName && r.reportName !== reportName) return false;
      if (from && r.sentAt.slice(0, 10) < from) return false;
      if (to && r.sentAt.slice(0, 10) > to) return false;
      return true;
    });
  }, [rows, searched, reportName, from, to]);

  return (
    <div className="ui-page">
      <PageHeader
        icon={<Mail size={20} />}
        title="Email Log"
        subtitle="Sent report history"
        actions={
          <Button variant="primary" icon={<Eye size={15} />} onClick={() => setSearched(true)}>
            Find Log
          </Button>
        }
      />

      <section className="ui-card">
        <div className="ui-filters">
          <Field label="Report Name">
            <Select value={reportName} onChange={(e) => setReportName(e.target.value)}>
              <option value="">All</option>
              <option value="Trade Report">Trade Report</option>
              <option value="Ledger Report">Ledger Report</option>
              <option value="Trial Balance">Trial Balance</option>
            </Select>
          </Field>
          <Field label="From Date">
            <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </Field>
          <Field label="To Date">
            <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </Field>
        </div>
        <p className="ui-muted">
          {searched
            ? `${filtered.length} email(s) · Report email send is not enabled yet`
            : 'Set filters and click Find Log'}
        </p>
      </section>

      <DataTable
        rows={filtered}
        emptyText={
          searched
            ? 'No emails sent for this period'
            : 'Click Find Log to search'
        }
        columns={[
          { key: 'at', header: 'Sent At', render: (r) => r.sentAt },
          { key: 'report', header: 'Report', render: (r) => r.reportName },
          { key: 'client', header: 'Client', render: (r) => r.clientCode || '—' },
          { key: 'to', header: 'To', render: (r) => r.toEmail },
          { key: 'status', header: 'Status', render: (r) => r.status },
        ]}
      />
    </div>
  );
}
