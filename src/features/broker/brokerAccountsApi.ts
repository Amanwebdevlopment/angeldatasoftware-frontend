import { apiRequest } from '@/shared/api/client';

export type BrokerAccountRow = {
  id: string;
  label: string;
  accountCode: string;
  clientCode: string;
  isActive: boolean;
  hasAngelSession: boolean;
  sessionLinkedAt: string | null;
  lastSyncAt: string | null;
  lastSyncStatus: string;
  lastSyncError: string | null;
  lastTradeCount: number;
};

export type AngelRegistrationUrls = {
  redirectUrl: string;
  postbackUrl: string;
  publisherLoginBase: string;
  frontendReturnUrl: string;
};

export type SyncResult = {
  brokerAccountId: string;
  clientCode: string;
  accountCode: string;
  ok: boolean;
  tradeCount: number;
  upserted: number;
  chargesEnriched?: number;
  chargesFailed?: number;
  error?: string;
};

export function listBrokerAccounts() {
  return apiRequest<{ success: true; data: BrokerAccountRow[] }>('/broker-accounts');
}

export function createBrokerAccount(body: {
  label?: string;
  accountCode?: string;
  clientCode: string;
  apiKey: string;
  pin: string;
  totpSecret: string;
}) {
  return apiRequest<{ success: true; data: BrokerAccountRow }>('/broker-accounts', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function deleteBrokerAccount(id: string) {
  return apiRequest<{ success: true; message: string }>(`/broker-accounts/${id}`, {
    method: 'DELETE',
  });
}

export function syncAngelTrades(brokerAccountId?: string) {
  return apiRequest<{
    success: true;
    data: { tradeDate: string; results: SyncResult[] };
  }>('/angel/sync', {
    method: 'POST',
    body: JSON.stringify(brokerAccountId ? { brokerAccountId } : {}),
  });
}

export function getAngelRegistrationUrls() {
  return apiRequest<{ success: true; data: AngelRegistrationUrls }>('/angel/registration-urls');
}

export function getAngelLoginUrl(brokerAccountId: string) {
  return apiRequest<{
    success: true;
    data: { loginUrl: string; redirectUrl: string; state: string };
  }>(`/angel/login-url?brokerAccountId=${encodeURIComponent(brokerAccountId)}`);
}
