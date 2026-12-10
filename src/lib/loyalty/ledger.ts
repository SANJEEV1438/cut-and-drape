import type { SupabaseClient } from '@supabase/supabase-js';
import { getLocalStore } from '@/lib/billing/local-store';
import type { PointsLedgerEntry } from '@/types/database';

export function addThreeMonths(date: Date = new Date()): string {
  const d = new Date(date);
  d.setMonth(d.getMonth() + 3);
  return d.toISOString();
}

export async function getAvailablePointsBalance(
  customerId: string,
  supabase?: SupabaseClient
): Promise<number> {
  const nowIso = new Date().toISOString();

  if (!supabase) {
    const store = getLocalStore();
    return store.pointsLedger
      .filter(
        (e) =>
          e.customer_id === customerId &&
          e.type === 'earn' &&
          e.remaining_points > 0 &&
          (!e.expires_at || e.expires_at > nowIso)
      )
      .reduce((sum, e) => sum + e.remaining_points, 0);
  }

  const { data } = await supabase
    .from('points_ledger')
    .select('remaining_points, expires_at')
    .eq('customer_id', customerId)
    .eq('type', 'earn')
    .gt('remaining_points', 0)
    .gt('expires_at', nowIso);

  return (data ?? []).reduce((sum, r) => sum + (r.remaining_points || 0), 0);
}

export async function redeemPointsFIFO(params: {
  customerId: string;
  billId: string;
  pointsToRedeem: number;
  note?: string;
  supabase?: SupabaseClient;
}): Promise<number> {
  const { customerId, billId, pointsToRedeem, note, supabase } = params;
  if (pointsToRedeem <= 0) return 0;

  const nowIso = new Date().toISOString();

  if (!supabase) {
    const store = getLocalStore();
    const earnRows = store.pointsLedger
      .filter(
        (e) =>
          e.customer_id === customerId &&
          e.type === 'earn' &&
          e.remaining_points > 0 &&
          (!e.expires_at || e.expires_at > nowIso)
      )
      .sort((a, b) => a.created_at.localeCompare(b.created_at));

    let left = pointsToRedeem;
    let deducted = 0;
    for (const row of earnRows) {
      if (left <= 0) break;
      const take = Math.min(row.remaining_points, left);
      row.remaining_points -= take;
      left -= take;
      deducted += take;
    }

    if (deducted > 0) {
      store.pointsLedger.push({
        id: `pl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        customer_id: customerId,
        bill_id: billId,
        type: 'redeem',
        points: -deducted,
        remaining_points: 0,
        expires_at: null,
        note: note || 'Redeemed on bill',
        created_at: new Date().toISOString(),
      });
    }
    return deducted;
  }

  const { data: earnRows } = await supabase
    .from('points_ledger')
    .select('*')
    .eq('customer_id', customerId)
    .eq('type', 'earn')
    .gt('remaining_points', 0)
    .gt('expires_at', nowIso)
    .order('created_at', { ascending: true });

  let left = pointsToRedeem;
  let deducted = 0;

  for (const row of (earnRows ?? []) as PointsLedgerEntry[]) {
    if (left <= 0) break;
    const take = Math.min(row.remaining_points, left);
    await supabase
      .from('points_ledger')
      .update({ remaining_points: row.remaining_points - take })
      .eq('id', row.id);
    left -= take;
    deducted += take;
  }

  if (deducted > 0) {
    await supabase.from('points_ledger').insert({
      customer_id: customerId,
      bill_id: billId,
      type: 'redeem',
      points: -deducted,
      remaining_points: 0,
      expires_at: null,
      note: note || 'Redeemed on bill',
    });
  }

  return deducted;
}

export async function earnPointsForBill(params: {
  customerId: string;
  billId: string;
  pointsEarned: number;
  note?: string;
  supabase?: SupabaseClient;
}) {
  const { customerId, billId, pointsEarned, note, supabase } = params;
  if (pointsEarned <= 0) return;

  const expiresAt = addThreeMonths();

  if (!supabase) {
    const store = getLocalStore();
    store.pointsLedger.push({
      id: `pl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      customer_id: customerId,
      bill_id: billId,
      type: 'earn',
      points: pointsEarned,
      remaining_points: pointsEarned,
      expires_at: expiresAt,
      note: note || 'Earned on bill payment',
      created_at: new Date().toISOString(),
    });
    return;
  }

  await supabase.from('points_ledger').insert({
    customer_id: customerId,
    bill_id: billId,
    type: 'earn',
    points: pointsEarned,
    remaining_points: pointsEarned,
    expires_at: expiresAt,
    note: note || 'Earned on bill payment',
  });
}

export async function reverseBillPoints(params: {
  customerId: string;
  billId: string;
  note?: string;
  supabase?: SupabaseClient;
}) {
  const { customerId, billId, note, supabase } = params;

  if (!supabase) {
    const store = getLocalStore();
    const linked = store.pointsLedger.filter(
      (e) => e.bill_id === billId && (e.type === 'earn' || e.type === 'redeem')
    );
    const netAlreadyReversed = store.pointsLedger
      .filter((e) => e.bill_id === billId && e.type === 'reversal')
      .reduce((s, e) => s + e.points, 0);

    const netPoints = linked.reduce((s, e) => s + e.points, 0) + netAlreadyReversed;

    // Zero out remaining_points on earn rows from this bill
    for (const row of linked) {
      if (row.type === 'earn') row.remaining_points = 0;
    }

    // If points were redeemed on this bill, restore them as a fresh earn row (with 3-month window)
    const redeemed = linked
      .filter((e) => e.type === 'redeem')
      .reduce((s, e) => s + Math.abs(e.points), 0);

    if (netPoints !== 0) {
      store.pointsLedger.push({
        id: `pl-rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        customer_id: customerId,
        bill_id: billId,
        type: 'reversal',
        points: -netPoints,
        remaining_points: 0,
        expires_at: null,
        note: note || 'Reversed due to bill update/cancellation',
        created_at: new Date().toISOString(),
      });
    }

    if (redeemed > 0) {
      store.pointsLedger.push({
        id: `pl-rest-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        customer_id: customerId,
        bill_id: billId,
        type: 'earn',
        points: redeemed,
        remaining_points: redeemed,
        expires_at: addThreeMonths(),
        note: 'Restored redeemed points from reversed bill',
        created_at: new Date().toISOString(),
      });
    }
    return;
  }

  const { data: linked } = await supabase
    .from('points_ledger')
    .select('*')
    .eq('bill_id', billId)
    .in('type', ['earn', 'redeem']);

  const { data: existingReversals } = await supabase
    .from('points_ledger')
    .select('points')
    .eq('bill_id', billId)
    .eq('type', 'reversal');

  const rows = (linked ?? []) as PointsLedgerEntry[];
  if (rows.length === 0) return;

  const netAlreadyReversed = (existingReversals ?? []).reduce((s, r) => s + (r.points || 0), 0);
  const netPoints = rows.reduce((s, r) => s + r.points, 0) + netAlreadyReversed;

  for (const r of rows) {
    if (r.type === 'earn' && r.remaining_points > 0) {
      await supabase.from('points_ledger').update({ remaining_points: 0 }).eq('id', r.id);
    }
  }

  if (netPoints !== 0) {
    await supabase.from('points_ledger').insert({
      customer_id: customerId,
      bill_id: billId,
      type: 'reversal',
      points: -netPoints,
      remaining_points: 0,
      expires_at: null,
      note: note || 'Reversed due to bill update/cancellation',
    });
  }

  const redeemed = rows
    .filter((r) => r.type === 'redeem')
    .reduce((s, r) => s + Math.abs(r.points), 0);

  if (redeemed > 0) {
    await supabase.from('points_ledger').insert({
      customer_id: customerId,
      bill_id: billId,
      type: 'earn',
      points: redeemed,
      remaining_points: redeemed,
      expires_at: addThreeMonths(),
      note: 'Restored redeemed points from reversed bill',
    });
  }
}

export async function expireOldPoints(supabase?: SupabaseClient): Promise<number> {
  const nowIso = new Date().toISOString();

  if (!supabase) {
    const store = getLocalStore();
    const expired = store.pointsLedger.filter(
      (e) =>
        e.type === 'earn' &&
        e.remaining_points > 0 &&
        e.expires_at &&
        e.expires_at <= nowIso
    );
    let count = 0;
    for (const row of expired) {
      const pts = row.remaining_points;
      row.remaining_points = 0;
      store.pointsLedger.push({
        id: `pl-exp-${Date.now()}-${count}`,
        customer_id: row.customer_id,
        bill_id: row.bill_id,
        type: 'expiry',
        points: -pts,
        remaining_points: 0,
        expires_at: null,
        note: 'Expired after 3 months',
        created_at: nowIso,
      });
      count++;
    }
    return count;
  }

  const { data: expired } = await supabase
    .from('points_ledger')
    .select('*')
    .eq('type', 'earn')
    .gt('remaining_points', 0)
    .lte('expires_at', nowIso);

  let count = 0;
  for (const row of (expired ?? []) as PointsLedgerEntry[]) {
    const pts = row.remaining_points;
    await supabase.from('points_ledger').update({ remaining_points: 0 }).eq('id', row.id);
    await supabase.from('points_ledger').insert({
      customer_id: row.customer_id,
      bill_id: row.bill_id,
      type: 'expiry',
      points: -pts,
      remaining_points: 0,
      expires_at: null,
      note: 'Expired after 3 months',
    });
    count++;
  }
  return count;
}
