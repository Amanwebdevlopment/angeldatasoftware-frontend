import { apiRequest } from '@/shared/api/client';

export type ChargeBy = 'QTY' | 'LOT' | 'FIXED';

export type SegmentBrokerageRate = {
  segment: string;
  chargeBy: ChargeBy;
  fixIntraday: number;
  fixDelivery: number;
  pctIntraday: number;
  pctDelivery: number;
  minPct: number;
  minRate: number;
  /** % of position value charged when position is held overnight. */
  overnightInterestPct: number;
};

export type SystemUserRow = {
  id: string;
  username: string;
  displayName: string;
  role: string;
  isActive: boolean;
  subBroker: string;
  segments: string;
  clientLimit: number;
  expiryDate: string | null;
  ledgerBalanceEnabled: boolean;
  marginEnabled: boolean;
  brokerAccountId: string | null;
  angelClientCode: string | null;
  hasAngelAccount: boolean;
  brokerageRates: SegmentBrokerageRate[];
  carryForwardInterestPct: number;
};

export type SystemUserDetail = SystemUserRow & {
  angel: {
    accountCode: string | null;
    clientCode: string | null;
    label: string | null;
    isActive: boolean;
    hasAngelSession: boolean;
    sessionLinkedAt: string | null;
    lastSyncAt: string | null;
    lastSyncStatus: string | null;
    lastSyncError: string | null;
    lastTradeCount: number;
  } | null;
  stats: {
    tradeDate: string;
    todayTradeCount: number;
    todayOurBrokerage: number;
    todayAngelBrokerage: number;
    todayAngelTotalCharges: number;
    latestCfCloseDate: string | null;
    latestCfInterest: number;
    latestCfBrokerage: number;
  };
};

export type BrokerageListRow = {
  userId: string;
  username: string;
  angelClientCode: string | null;
  segment: string;
  chargeBy: string;
  fixIntraday: number;
  fixDelivery: number;
  pctIntraday: number;
  pctDelivery: number;
  minPct: number;
  minRate: number;
};

export type CreateSystemUserBody = {
  username: string;
  password: string;
  displayName?: string;
  subBroker?: string;
  segments?: string;
  clientLimit?: number;
  expiryDate: string;
  ledgerBalanceEnabled?: boolean;
  marginEnabled?: boolean;
  isActive?: boolean;
  angel: {
    clientCode: string;
    apiKey: string;
    pin: string;
    totpSecret: string;
    accountCode?: string;
    label?: string;
    localIp?: string;
    publicIp?: string;
    macAddress?: string;
  };
  brokerageRates?: SegmentBrokerageRate[];
  carryForwardInterestPct?: number;
};

export type UpdateSystemUserBody = {
  displayName?: string;
  password?: string;
  subBroker?: string;
  segments?: string;
  clientLimit?: number;
  expiryDate?: string | null;
  ledgerBalanceEnabled?: boolean;
  marginEnabled?: boolean;
  isActive?: boolean;
  carryForwardInterestPct?: number;
  brokerageRates?: SegmentBrokerageRate[];
};

export const DEFAULT_BROKERAGE_SEGMENTS = [
  'NSECASH',
  'BSECASH',
  'NSEFUT',
  'NSEOPT',
  'BFO',
  'MCXFUT',
  'MCXOPT',
] as const;

/** Default firm brokerage above Angel (~₹20): equity ₹40/trade, F&O ₹40/lot. */
export function emptyBrokerageRates(): SegmentBrokerageRate[] {
  return DEFAULT_BROKERAGE_SEGMENTS.map((segment) => {
    const equity = segment === 'NSECASH' || segment === 'BSECASH';
    return {
      segment,
      chargeBy: equity ? 'FIXED' : 'LOT',
      fixIntraday: 40,
      fixDelivery: 40,
      pctIntraday: 0,
      pctDelivery: 0,
      minPct: 0,
      minRate: 0,
      overnightInterestPct: 0,
    };
  });
}

export function listSystemUsers() {
  return apiRequest<{ success: true; data: SystemUserRow[] }>('/users');
}

export function getSystemUser(id: string) {
  return apiRequest<{ success: true; data: SystemUserDetail }>(`/users/${id}`);
}

export function createSystemUser(body: CreateSystemUserBody) {
  return apiRequest<{ success: true; data: SystemUserRow }>('/users', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateSystemUser(userId: string, body: UpdateSystemUserBody) {
  return apiRequest<{ success: true; data: SystemUserDetail }>(`/users/${userId}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function updateUserBrokerage(
  userId: string,
  brokerageRates: SegmentBrokerageRate[],
  carryForwardInterestPct?: number,
) {
  return apiRequest<{ success: true; data: SystemUserRow }>(`/users/${userId}/brokerage`, {
    method: 'PATCH',
    body: JSON.stringify({ brokerageRates, carryForwardInterestPct }),
  });
}

export function listUserBrokerage() {
  return apiRequest<{ success: true; data: BrokerageListRow[] }>('/users/brokerage');
}
