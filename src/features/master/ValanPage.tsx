'use client';

import Link from 'next/link';
import { CalendarRange, Plus } from 'lucide-react';
import { sampleValans } from '../../shared/data/mock';
import { Badge } from '../../shared/ui/Badge';
import { Button } from '../../shared/ui/Button';
import { DataTable } from '../../shared/ui/DataTable';
import { PageHeader } from '../../shared/ui/PageHeader';

export function ValanPage() {
  return (
    <div className="ui-page">
      <PageHeader
        icon={<CalendarRange size={20} />}
        title="Valan"
        subtitle="Settlement period master"
        actions={
          <Link href="/master/valan/add">
            <Button variant="primary" icon={<Plus size={15} />}>
              Add Valan
            </Button>
          </Link>
        }
      />

      <DataTable
        rows={sampleValans}
        columns={[
          { key: 'name', header: 'Valan Name', render: (r) => r.name },
          { key: 'segment', header: 'Segment', render: (r) => r.segment },
          { key: 'start', header: 'Start Date', render: (r) => r.start },
          { key: 'end', header: 'End Date', render: (r) => r.end },
          { key: 'daily', header: 'Daily Billing', render: (r) => r.dailyBilling },
          {
            key: 'status',
            header: 'Status',
            render: (r) => <Badge tone={r.status === 'Open' ? 'green' : 'red'}>{r.status}</Badge>,
          },
          {
            key: 'view',
            header: 'View',
            render: (r) => (
              <Link href={`/master/valan/${r.name}`}>
                <Button variant="ghost">Edit</Button>
              </Link>
            ),
          },
        ]}
      />
    </div>
  );
}
