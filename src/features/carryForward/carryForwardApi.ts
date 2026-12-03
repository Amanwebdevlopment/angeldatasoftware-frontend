import { apiRequest } from '@/shared/api/client';

export type CarryForwardCloseRow = {
  id: string;
  closeDate: string;
  trigger: string;
  status: string;
  segments: string[];
  accountCount: number;
  lineCount: number;
  totalOurBrokerage: number;
  totalDailyTradeBrokerage: number;
  totalInterest: number;
  error: string | null;
  startedAt: string;
  finishedAt: string | null;
};

export type CarryForwardLineRow = {
  id: string;
  closeId: string;
  username: string;
  clientCode: string;
  accountCode: string;
  segment: string;
  exchange: string;
  symbol: string;
  productType: string;
  netQty: number;
  avgRate: number;
  netValue: number;
  ourBrokerage: number;
  dailyTradeBrokerage: number;
  interestAmount: number;
  interestPct: number;
  interestDays: number;
};

export type MemberSettings = {
  id: string;
  memberId: string;
  carryForwardCronEnabled: boolean;
  carryForwardCronTime: string;
  carryForwardSegments: string[];
  lastCarryForwardRunAt: string | null;
  lastCarryForwardRunStatus: string;
  lastCarryForwardRunError: string | null;
};

export function listCarryForwardCloses() {
  return apiRequest<{ success: true; data: CarryForwardCloseRow[] }>('/carry-forward/closes');
}

export function getCarryForwardClose(id: string) {
  return apiRequest<{
    success: true;
    data: { close: CarryForwardCloseRow; lines: CarryForwardLineRow[] };
  }>(`/carry-forward/closes/${id}`);
}

export function runCarryForwardClose(body?: { force?: boolean; closeDate?: string }) {
  return apiRequest<{ success: true; data: CarryForwardCloseRow }>('/carry-forward/run', {
    method: 'POST',
    body: JSON.stringify(body || {}),
  });
}

export function getMemberSettings() {
  return apiRequest<{ success: true; data: MemberSettings }>('/settings');
}

export function updateMemberSettings(body: Partial<MemberSettings>) {
  return apiRequest<{ success: true; data: MemberSettings }>('/settings', {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}
