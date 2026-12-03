import { apiRequest } from '@/shared/api/client';

export type PositionRow = {
  brokerAccountId: string;
  clientCode: string;
  accountCode: string;
  exchange: string;
  segment: string;
  symbol: string;
  productType: string;
  buyQty: number;
  sellQty: number;
  netQty: number;
  avgRate: number;
  buyAvg: number;
  sellAvg: number;
  netValue: number;
  lot: number;
  /** Distinct CF close dates this position was charged (12 AM cron). */
  cfDays?: number;
  /** Cumulative CF brokerage already charged by cron. */
  cfBrokerage?: number;
  /** Cumulative overnight interest already charged by cron. */
  cfInterest?: number;
  /** Open CF position waiting for tonight's 12 AM charge. */
  todayOpen?: boolean;
};

export type PositionCfHistoryEntry = {
  id: string;
  closeId: string;
  closeDate: string;
  trigger: string;
  chargedAt: string | null;
  status: 'charged';
  clientCode: string;
  segment: string;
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

export type PositionTradeLeg = {
  id: string;
  tradeDate: string;
  fillTime: string;
  side: string;
  qty: number;
  price: number;
  tradeValue: number;
  productType: string;
  exchange: string;
  orderId: string;
  fillId: string;
  ourBrokerage: number;
};

export type PositionTradeSummary = {
  firstTradeDate: string | null;
  lastTradeDate: string | null;
  buyQty: number;
  sellQty: number;
  buyValue: number;
  sellValue: number;
  buyAvg: number;
  sellAvg: number;
  netQty: number;
  positionSide: 'LONG' | 'SHORT' | 'FLAT';
};

export type PositionCfHistory = {
  clientCode: string;
  segment: string;
  symbol: string;
  cfDays: number;
  totalOurBrokerage: number;
  totalDailyTradeBrokerage: number;
  totalInterest: number;
  tradeSummary: PositionTradeSummary;
  trades: PositionTradeLeg[];
  entries: PositionCfHistoryEntry[];
};

export function listAngelPositions(filters: { clientCode?: string; brokerAccountId?: string } = {}) {
  const params = new URLSearchParams();
  if (filters.clientCode) params.set('clientCode', filters.clientCode);
  if (filters.brokerAccountId) params.set('brokerAccountId', filters.brokerAccountId);
  const qs = params.toString();
  return apiRequest<{ success: true; data: { items: PositionRow[]; total: number } }>(
    `/angel/positions${qs ? `?${qs}` : ''}`,
  );
}

export function getPositionCfHistory(filters: {
  clientCode: string;
  segment: string;
  symbol: string;
}) {
  const params = new URLSearchParams();
  params.set('clientCode', filters.clientCode);
  params.set('segment', filters.segment);
  params.set('symbol', filters.symbol);
  return apiRequest<{ success: true; data: PositionCfHistory }>(
    `/angel/positions/cf-history?${params.toString()}`,
  );
}
