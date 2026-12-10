import type {
  Bill,
  BillChangeLog,
  Customer,
  Enquiry,
  PointsLedgerEntry,
} from '@/types/database';

interface LocalStore {
  yearCounters: Record<number, number>;
  customers: Customer[];
  bills: Bill[];
  changeLogs: BillChangeLog[];
  pointsLedger: PointsLedgerEntry[];
  enquiries: Enquiry[];
}

const globalForStore = globalThis as unknown as { __cdLocalStore?: LocalStore };

function getStore(): LocalStore {
  if (!globalForStore.__cdLocalStore) {
    globalForStore.__cdLocalStore = {
      yearCounters: { 2026: 0 },
      customers: [],
      bills: [],
      changeLogs: [],
      pointsLedger: [],
      enquiries: [],
    };
  }
  return globalForStore.__cdLocalStore;
}

export function localNextBillNumber(year: number): string {
  const store = getStore();
  const next = (store.yearCounters[year] || 0) + 1;
  store.yearCounters[year] = next;
  return `INV-${year}-${String(next).padStart(4, '0')}`;
}

export function getLocalStore(): LocalStore {
  return getStore();
}
