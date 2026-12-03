import { Suspense } from 'react';
import { BrokerAccountsPage } from '@/features/broker/BrokerAccountsPage';

export default function Page() {
  return (
    <Suspense fallback={<div className="dash-loading">Loading…</div>}>
      <BrokerAccountsPage />
    </Suspense>
  );
}
