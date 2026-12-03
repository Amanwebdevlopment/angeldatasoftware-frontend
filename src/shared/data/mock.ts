/** Segment options only — no sample/dummy business rows. */
export const segments = [
  'NSECASH',
  'BSECASH',
  'NSEFUT',
  'NSEOPT',
  'BFO',
  'MCXFUT',
  'MCXOPT',
];

export const sampleAccounts: Array<{
  code: string;
  name: string;
  head: string;
  subBroker: string;
  mobile: string;
  email: string;
  active: boolean;
}> = [];

export const sampleBrokerage: Array<{
  client: string;
  segment: string;
  fix: string;
  percent: string;
  scriptWise: string;
  sbFix: string;
  sbPercent: string;
}> = [];

export const sampleValans: Array<{
  name: string;
  segment: string;
  start: string;
  end: string;
  dailyBilling: string;
  status: string;
}> = [];

export const sampleTrades: Array<{
  time: string;
  type: string;
  segment: string;
  script: string;
  side: string;
  client: string;
  qty: number;
  lot: number;
  rate: number;
  user: string;
}> = [];

export const samplePositions: Array<{
  client: string;
  segment: string;
  script: string;
  buyQty: number;
  sellQty: number;
  netQty: number;
  avgRate: number;
  mtm: number;
}> = [];

export const sampleFinance: Array<{
  date: string;
  type: string;
  book: string;
  client: string;
  debit: string;
  credit: string;
  amount: number;
  remark: string;
}> = [];

export const sampleUsers: Array<{
  username: string;
  subBroker: string;
  segments: string;
  clientLimit: string;
  expiry: string;
  active: boolean;
}> = [];
