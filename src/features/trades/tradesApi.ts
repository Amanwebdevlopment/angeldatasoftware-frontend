import { apiRequest } from '@/shared/api/client';

export type TradeRow = {
  id: string;
  accountCode: string;
  clientCode: string;
  tradeDate: string;
  fillTime: string;
  exchange: string;
  segment: string;
  symbol: string;
  side: string;
  productType: string;
  qty: number;
  lot: number;
  price: number;
  tradeValue: number;
  orderId: string;
  fillId: string;
  ourBrokerage: number;
  angelBrokerage: number | null;
  angelTotalCharges: number | null;
  chargesStatus: string;
  chargesError?: string | null;
};

export type TradeTotals = {
  ourBrokerage: number;
  angelBrokerage: number;
  angelTotalCharges: number;
  netBrokerageEarned: number;
  netAfterAngelCharges: number;
  buyValue: number;
  sellValue: number;
  activeClients: number;
  dayPnl: number | null;
};

export type TradeListResponse = {
  success: true;
  data: {
    items: TradeRow[];
    page: number;
    limit: number;
    total: number;
    totals?: TradeTotals;
  };
};

export type TradeFilters = {
  from?: string;
  to?: string;
  clientCode?: string;
  segment?: string;
  side?: string;
  symbol?: string;
  page?: number;
  limit?: number;
};

export const emptyTradeTotals = (): TradeTotals => ({
  ourBrokerage: 0,
  angelBrokerage: 0,
  angelTotalCharges: 0,
  netBrokerageEarned: 0,
  netAfterAngelCharges: 0,
  buyValue: 0,
  sellValue: 0,
  activeClients: 0,
  dayPnl: null,
});

export function listTrades(filters: TradeFilters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      params.set(key, String(value));
    }
  });
  const qs = params.toString();
  return apiRequest<TradeListResponse>(`/trades${qs ? `?${qs}` : ''}`);
}

/** Fetch all matching trades (pages until exhausted). */
export async function listAllTrades(filters: Omit<TradeFilters, 'page' | 'limit'> = {}) {
  const pageSize = 2000;
  let page = 1;
  const items: TradeRow[] = [];
  let totals = emptyTradeTotals();
  let total = 0;

  for (;;) {
    const res = await listTrades({ ...filters, page, limit: pageSize });
    items.push(...res.data.items);
    total = res.data.total;
    if (page === 1 && res.data.totals) totals = { ...emptyTradeTotals(), ...res.data.totals };
    if (items.length >= total || res.data.items.length === 0) break;
    page += 1;
    if (page > 50) break;
  }

  return { items, total, totals };
}
