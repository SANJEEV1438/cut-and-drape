import { NextResponse } from 'next/server';
import { calculateBillTotals, calculateLineTotal } from '@/lib/billing/calculations';
import { getLocalStore } from '@/lib/billing/local-store';
import {
  earnPointsForBill,
  getAvailablePointsBalance,
  redeemPointsFIFO,
  reverseBillPoints,
} from '@/lib/loyalty/ledger';
import { createServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { assertAdminApi } from '@/lib/supabase/session';
import type { BillAddon } from '@/types/database';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await assertAdminApi();
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.status === 401 ? 'Unauthorized' : 'Forbidden' },
      { status: auth.status }
    );
  }
  const { id } = await params;

  if (!isSupabaseConfigured()) {
    const store = getLocalStore();
    const bill = store.bills.find((b) => b.id === id);
    if (!bill) return NextResponse.json({ error: 'Bill not found' }, { status: 404 });
    const customer = store.customers.find((c) => c.id === bill.customer_id);
    const changeLog = store.changeLogs
      .filter((l) => l.bill_id === id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
    return NextResponse.json({ bill: { ...bill, customer }, changeLog });
  }

  const supabase = await createServerSupabaseClient();

  const [{ data: bill, error }, { data: changeLog }] = await Promise.all([
    supabase
      .from('bills')
      .select('*, customer:customers(*), items:bill_items(*)')
      .eq('id', id)
      .single(),
    supabase
      .from('bill_change_log')
      .select('*')
      .eq('bill_id', id)
      .order('created_at', { ascending: false }),
  ]);

  if (error || !bill) return NextResponse.json({ error: 'Bill not found' }, { status: 404 });
  return NextResponse.json({ bill, changeLog: changeLog ?? [] });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await assertAdminApi();
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.status === 401 ? 'Unauthorized' : 'Forbidden' },
      { status: auth.status }
    );
  }
  const { id } = await params;
  const body = await request.json();

  if (!isSupabaseConfigured()) {
    const store = getLocalStore();
    const bill = store.bills.find((b) => b.id === id);
    if (!bill) return NextResponse.json({ error: 'Bill not found' }, { status: 404 });

    const nowIso = new Date().toISOString();

    if (body.action === 'cancel') {
      if (bill.status === 'cancelled') {
        return NextResponse.json({ ok: true, bill });
      }
      bill.status = 'cancelled';
      bill.updated_at = nowIso;

      await reverseBillPoints({
        customerId: bill.customer_id,
        billId: bill.id,
        note: `Cancelled ${bill.bill_number}`,
      });

      store.changeLogs.push({
        id: `bcl-${Date.now()}`,
        bill_id: bill.id,
        changed_by: null,
        summary: `Cancelled ${bill.bill_number} (points reversed)`,
        diff: { action: 'cancel' },
        created_at: nowIso,
      });

      return NextResponse.json({ ok: true, bill });
    }

    // Edit bill: reverse prior bill points first, then recalculate
    const prevTotal = bill.total;
    await reverseBillPoints({
      customerId: bill.customer_id,
      billId: bill.id,
      note: `Recalculating ${bill.bill_number} on edit`,
    });

    const itemsInput = (body.items || bill.items || []) as Array<{
      price_item_id: string | null;
      item_name_en: string;
      quantity: number;
      description?: string;
      unit_price: number;
      addons?: BillAddon[];
    }>;

    const availablePoints = await getAvailablePointsBalance(bill.customer_id);
    const pointsToRedeem =
      body.points_to_redeem !== undefined ? Number(body.points_to_redeem) : bill.points_redeemed;

    const totals = calculateBillTotals({
      items: itemsInput,
      pointsToRedeem,
      availablePoints,
    });

    bill.subtotal = totals.subtotal;
    bill.points_redeemed = totals.pointsRedeemed;
    bill.loyalty_discount = totals.loyaltyDiscount;
    bill.total = totals.total;
    bill.points_earned = totals.pointsEarned;
    if ('notes' in body) bill.notes = body.notes || null;
    bill.updated_at = nowIso;
    bill.items = itemsInput.map((item, idx) => ({
      id: `bi-${Date.now()}-${idx}`,
      bill_id: bill.id,
      price_item_id: item.price_item_id || null,
      item_name_en: item.item_name_en,
      quantity: Math.max(1, Math.round(item.quantity)),
      description: item.description || null,
      unit_price: Math.round(item.unit_price),
      line_total: calculateLineTotal(item.quantity, item.unit_price, item.addons ?? []),
      addons: item.addons ?? [],
      price_out_of_range: false,
      sort_order: idx + 1,
    }));

    if (totals.pointsRedeemed > 0) {
      await redeemPointsFIFO({
        customerId: bill.customer_id,
        billId: bill.id,
        pointsToRedeem: totals.pointsRedeemed,
        note: `Redeemed on ${bill.bill_number} (edited)`,
      });
    }
    if (totals.pointsEarned > 0) {
      await earnPointsForBill({
        customerId: bill.customer_id,
        billId: bill.id,
        pointsEarned: totals.pointsEarned,
        note: `Earned on ${bill.bill_number} (edited)`,
      });
    }

    store.changeLogs.push({
      id: `bcl-${Date.now()}`,
      bill_id: bill.id,
      changed_by: null,
      summary: `Edited ${bill.bill_number}: Total ₹${prevTotal} → ₹${totals.total}`,
      diff: { prevTotal, newTotal: totals.total, points_earned: totals.pointsEarned },
      created_at: nowIso,
    });

    return NextResponse.json({ ok: true, bill });
  }

  const supabase = await createServerSupabaseClient();

  const { data: existing, error: fetchErr } = await supabase
    .from('bills')
    .select('*, items:bill_items(*)')
    .eq('id', id)
    .single();

  if (fetchErr || !existing) {
    return NextResponse.json({ error: 'Bill not found' }, { status: 404 });
  }

  if (body.action === 'cancel') {
    if (existing.status === 'cancelled') {
      return NextResponse.json({ ok: true, bill: existing });
    }

    const { data: updated, error: updErr } = await supabase
      .from('bills')
      .update({ status: 'cancelled', updated_at: new Date().toISOString() })
      .eq('id', id)
      .select('*, customer:customers(*), items:bill_items(*)')
      .single();

    if (updErr) return NextResponse.json({ error: updErr.message }, { status: 500 });

    await reverseBillPoints({
      customerId: existing.customer_id,
      billId: existing.id,
      note: `Cancelled ${existing.bill_number}`,
      supabase,
    });

    await supabase.from('bill_change_log').insert({
      bill_id: id,
      changed_by: auth.userId,
      summary: `Cancelled ${existing.bill_number} (points reversed)`,
      diff: { action: 'cancel' },
    });

    return NextResponse.json({ ok: true, bill: updated });
  }

  // Edit bill
  await reverseBillPoints({
    customerId: existing.customer_id,
    billId: existing.id,
    note: `Recalculating ${existing.bill_number} on edit`,
    supabase,
  });

  const itemsInput = (body.items || existing.items || []) as Array<{
    price_item_id: string | null;
    item_name_en: string;
    quantity: number;
    description?: string;
    unit_price: number;
    addons?: BillAddon[];
  }>;

  const availablePoints = await getAvailablePointsBalance(existing.customer_id, supabase);
  const pointsToRedeem =
    body.points_to_redeem !== undefined ? Number(body.points_to_redeem) : existing.points_redeemed;

  const totals = calculateBillTotals({
    items: itemsInput,
    pointsToRedeem,
    availablePoints,
  });

  const { data: updated, error: updErr } = await supabase
    .from('bills')
    .update({
      subtotal: totals.subtotal,
      points_redeemed: totals.pointsRedeemed,
      loyalty_discount: totals.loyaltyDiscount,
      total: totals.total,
      points_earned: totals.pointsEarned,
      notes: 'notes' in body ? body.notes || null : existing.notes,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select('*, customer:customers(*)')
    .single();

  if (updErr || !updated) {
    return NextResponse.json({ error: updErr?.message || 'Update failed' }, { status: 500 });
  }

  await supabase.from('bill_items').delete().eq('bill_id', id);
  await supabase.from('bill_items').insert(
    itemsInput.map((item, idx) => ({
      bill_id: id,
      price_item_id: item.price_item_id || null,
      item_name_en: item.item_name_en,
      quantity: Math.max(1, Math.round(item.quantity)),
      description: item.description || null,
      unit_price: Math.round(item.unit_price),
      line_total: calculateLineTotal(item.quantity, item.unit_price, item.addons ?? []),
      addons: item.addons ?? [],
      price_out_of_range: false,
      sort_order: idx + 1,
    }))
  );

  if (totals.pointsRedeemed > 0) {
    await redeemPointsFIFO({
      customerId: existing.customer_id,
      billId: id,
      pointsToRedeem: totals.pointsRedeemed,
      note: `Redeemed on ${existing.bill_number} (edited)`,
      supabase,
    });
  }
  if (totals.pointsEarned > 0) {
    await earnPointsForBill({
      customerId: existing.customer_id,
      billId: id,
      pointsEarned: totals.pointsEarned,
      note: `Earned on ${existing.bill_number} (edited)`,
      supabase,
    });
  }

  await supabase.from('bill_change_log').insert({
    bill_id: id,
    changed_by: auth.userId,
    summary: `Edited ${existing.bill_number}: Total ₹${existing.total} → ₹${totals.total}`,
    diff: {
      prevTotal: existing.total,
      newTotal: totals.total,
      points_earned: totals.pointsEarned,
    },
  });

  return NextResponse.json({ ok: true, bill: updated });
}
