import { NextResponse } from 'next/server';
import { calculateBillTotals, calculateLineTotal } from '@/lib/billing/calculations';
import { getLocalStore, localNextBillNumber } from '@/lib/billing/local-store';
import {
  earnPointsForBill,
  getAvailablePointsBalance,
  redeemPointsFIFO,
} from '@/lib/loyalty/ledger';
import { createServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { assertAdminApi } from '@/lib/supabase/session';
import type { BillAddon, BillItem } from '@/types/database';

export async function GET(request: Request) {
  const auth = await assertAdminApi();
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.status === 401 ? 'Unauthorized' : 'Forbidden' },
      { status: auth.status }
    );
  }
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q')?.trim().toLowerCase() || '';
  const from = searchParams.get('from') || '';
  const to = searchParams.get('to') || '';

  if (!isSupabaseConfigured()) {
    const store = getLocalStore();
    let bills = store.bills.map((b) => ({
      ...b,
      customer: store.customers.find((c) => c.id === b.customer_id),
    }));

    if (q) {
      bills = bills.filter(
        (b) =>
          b.bill_number.toLowerCase().includes(q) ||
          (b.customer?.name.toLowerCase().includes(q) ?? false) ||
          (b.customer?.phone.includes(q) ?? false)
      );
    }
    if (from) bills = bills.filter((b) => b.created_at.slice(0, 10) >= from);
    if (to) bills = bills.filter((b) => b.created_at.slice(0, 10) <= to);

    bills.sort((a, b) => b.created_at.localeCompare(a.created_at));
    return NextResponse.json({ bills });
  }

  const supabase = await createServerSupabaseClient();

  let query = supabase
    .from('bills')
    .select('*, customer:customers(*)')
    .order('created_at', { ascending: false });

  if (from) query = query.gte('created_at', `${from}T00:00:00.000Z`);
  if (to) query = query.lte('created_at', `${to}T23:59:59.999Z`);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  let bills = data ?? [];
  if (q) {
    bills = bills.filter(
      (b) =>
        b.bill_number.toLowerCase().includes(q) ||
        (b.customer?.name?.toLowerCase().includes(q) ?? false) ||
        (b.customer?.phone?.includes(q) ?? false)
    );
  }

  return NextResponse.json({ bills });
}

export async function POST(request: Request) {
  const auth = await assertAdminApi();
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.status === 401 ? 'Unauthorized' : 'Forbidden' },
      { status: auth.status }
    );
  }
  try {
    const body = await request.json();
    const customerName = String(body.customer_name || '').trim();
    const customerPhone = String(body.customer_phone || '').trim();
    const itemsInput = (body.items || []) as Array<{
      price_item_id: string | null;
      item_name_en: string;
      quantity: number;
      description?: string;
      unit_price: number;
      addons?: BillAddon[];
    }>;
    const pointsToRedeem = Number(body.points_to_redeem || 0);
    const notes = body.notes ? String(body.notes).trim() : null;

    if (!customerPhone || !customerName) {
      return NextResponse.json(
        { error: 'Customer name and phone number are required.' },
        { status: 400 }
      );
    }

    if (itemsInput.length === 0) {
      return NextResponse.json({ error: 'Add at least one bill item.' }, { status: 400 });
    }

    const year = new Date().getFullYear();

    if (!isSupabaseConfigured()) {
      const store = getLocalStore();
      let customer = store.customers.find((c) => c.phone === customerPhone);
      if (!customer) {
        customer = {
          id: `cust-${Date.now()}`,
          phone: customerPhone,
          name: customerName,
          created_at: new Date().toISOString(),
        };
        store.customers.push(customer);
      } else if (customer.name !== customerName) {
        customer.name = customerName;
      }

      const availablePoints = await getAvailablePointsBalance(customer.id);
      const totals = calculateBillTotals({
        items: itemsInput,
        pointsToRedeem,
        availablePoints,
      });

      const billId = `bill-${Date.now()}`;
      const billNumber = localNextBillNumber(year);
      const nowIso = new Date().toISOString();

      const billItems: BillItem[] = itemsInput.map((item, idx) => ({
        id: `bi-${Date.now()}-${idx}`,
        bill_id: billId,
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

      const bill = {
        id: billId,
        bill_number: billNumber,
        customer_id: customer.id,
        customer,
        status: 'active' as const,
        subtotal: totals.subtotal,
        points_redeemed: totals.pointsRedeemed,
        loyalty_discount: totals.loyaltyDiscount,
        total: totals.total,
        points_earned: totals.pointsEarned,
        notes,
        created_at: nowIso,
        updated_at: nowIso,
        items: billItems,
      };

      store.bills.push(bill);
      store.changeLogs.push({
        id: `bcl-${Date.now()}`,
        bill_id: billId,
        changed_by: null,
        summary: `Created ${billNumber} (Total ₹${totals.total})`,
        diff: { action: 'create', total: totals.total, points_earned: totals.pointsEarned },
        created_at: nowIso,
      });

      if (totals.pointsRedeemed > 0) {
        await redeemPointsFIFO({
          customerId: customer.id,
          billId,
          pointsToRedeem: totals.pointsRedeemed,
          note: `Redeemed on ${billNumber}`,
        });
      }
      if (totals.pointsEarned > 0) {
        await earnPointsForBill({
          customerId: customer.id,
          billId,
          pointsEarned: totals.pointsEarned,
          note: `Earned on ${billNumber}`,
        });
      }

      return NextResponse.json({ ok: true, bill });
    }

    const supabase = await createServerSupabaseClient();

    // Upsert customer by unique phone
    const { data: customer, error: custErr } = await supabase
      .from('customers')
      .upsert({ phone: customerPhone, name: customerName }, { onConflict: 'phone' })
      .select()
      .single();

    if (custErr || !customer) {
      return NextResponse.json(
        { error: custErr?.message || 'Failed to save customer' },
        { status: 500 }
      );
    }

    const availablePoints = await getAvailablePointsBalance(customer.id, supabase);
    const totals = calculateBillTotals({
      items: itemsInput,
      pointsToRedeem,
      availablePoints,
    });

    // Generate atomic sequential bill number
    const { data: billNumber, error: seqErr } = await supabase.rpc('next_bill_number', {
      p_year: year,
    });
    if (seqErr || !billNumber) {
      return NextResponse.json(
        { error: seqErr?.message || 'Failed to generate bill number' },
        { status: 500 }
      );
    }

    const { data: bill, error: billErr } = await supabase
      .from('bills')
      .insert({
        bill_number: billNumber,
        customer_id: customer.id,
        status: 'active',
        subtotal: totals.subtotal,
        points_redeemed: totals.pointsRedeemed,
        loyalty_discount: totals.loyaltyDiscount,
        total: totals.total,
        points_earned: totals.pointsEarned,
        notes,
      })
      .select('*, customer:customers(*)')
      .single();

    if (billErr || !bill) {
      return NextResponse.json(
        { error: billErr?.message || 'Failed to save bill' },
        { status: 500 }
      );
    }

    const billItemsPayload = itemsInput.map((item, idx) => ({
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

    await supabase.from('bill_items').insert(billItemsPayload);
    await supabase.from('bill_change_log').insert({
      bill_id: bill.id,
      changed_by: auth.userId,
      summary: `Created ${billNumber} (Total ₹${totals.total})`,
      diff: { action: 'create', total: totals.total, points_earned: totals.pointsEarned },
    });

    if (totals.pointsRedeemed > 0) {
      await redeemPointsFIFO({
        customerId: customer.id,
        billId: bill.id,
        pointsToRedeem: totals.pointsRedeemed,
        note: `Redeemed on ${billNumber}`,
        supabase,
      });
    }
    if (totals.pointsEarned > 0) {
      await earnPointsForBill({
        customerId: customer.id,
        billId: bill.id,
        pointsEarned: totals.pointsEarned,
        note: `Earned on ${billNumber}`,
        supabase,
      });
    }

    return NextResponse.json({ ok: true, bill });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create bill' },
      { status: 500 }
    );
  }
}
