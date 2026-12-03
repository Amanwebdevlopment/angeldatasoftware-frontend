'use client';

import Link from 'next/link';
import { Plus, Users } from 'lucide-react';
import { sampleAccounts } from '../../shared/data/mock';
import { Badge } from '../../shared/ui/Badge';
import { Button } from '../../shared/ui/Button';
import { DataTable } from '../../shared/ui/DataTable';
import { PageHeader } from '../../shared/ui/PageHeader';

export function AccountsPage() {
  return (
    <div className="ui-page">
      <PageHeader
        icon={<Users size={20} />}
        title="Account"
        subtitle="Client / Sub-broker master"
        actions={
          <Link href="/master/accounts/add">
            <Button variant="primary" icon={<Plus size={15} />}>
              Add Account
            </Button>
          </Link>
        }
      />

      <DataTable
        rows={sampleAccounts}
        columns={[
          { key: 'code', header: 'Account Code', render: (r) => r.code },
          { key: 'name', header: 'Account Name', render: (r) => r.name },
          { key: 'head', header: 'Type/Head', render: (r) => r.head },
          { key: 'sb', header: 'Subbroker', render: (r) => r.subBroker },
          { key: 'mobile', header: 'Mobile', render: (r) => r.mobile || '-' },
          { key: 'email', header: 'Email', render: (r) => r.email || '-' },
          {
            key: 'active',
            header: 'Active',
            render: (r) => <Badge tone={r.active ? 'green' : 'red'}>{r.active ? 'Active' : 'Inactive'}</Badge>,
          },
          {
            key: 'view',
            header: 'View',
            render: (r) => (
              <Link href={`/master/accounts/${r.code}`}>
                <Button variant="ghost">Edit</Button>
              </Link>
            ),
          },
        ]}
      />
    </div>
  );
}
