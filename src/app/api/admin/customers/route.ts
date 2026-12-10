import { NextResponse } from 'next/server';
import { getLocalStore } from '@/lib/billing/local-store';
import { getAvailablePointsBalance } from '@/lib/loyalty/ledger';
import { createServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { assertAdminApi } from '@/lib/supabase/session';

export async function GET(request: Request) {
  const auth = await assertAdminApi();
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.status === 401 ? 'Unauthorized' : 'Forbidden' },
      { status: auth.status }
    );
  }
  const { searchParams } = new URL(request.url);
  const phone = searchParams.get('phone')?.trim();

  if (!isSupabaseConfigured()) {
    const store = getLocalStore();
    if (phone) {
      const customer = store.customers.find((c) => c.phone === phone) ?? null;
      if (!customer) return NextResponse.json({ customer: null, pointsBalance: 0, ledger: [] });
      const pointsBalance = await getAvailablePointsBalance(customer.id);
      const ledger = store.pointsLedger
        .filter((l) => l.customer_id === customer.id)
        .sort((a, b) => b.created_at.localeCompare(a.created_at));
      return NextResponse.json({ customer, pointsBalance, ledger });
    }

    const customersWithPoints = await Promise.all(
      store.customers.map(async (c) => ({
        ...c,
        pointsBalance: await getAvailablePointsBalance(c.id),
      }))
    );
    return NextResponse.json({ customers: customersWithPoints });
  }

  const supabase = await createServerSupabaseClient();

  if (phone) {
    const { data: customer } = await supabase
      .from('customers')
      .select('*')
      .eq('phone', phone)
      .maybeSingle();

    if (!customer) {
      return NextResponse.json({ customer: null, pointsBalance: 0, ledger: [] });
    }

    const [pointsBalance, { data: ledger }] = await Promise.all([
      getAvailablePointsBalance(customer.id, supabase),
      supabase
        .from('points_ledger')
        .select('*')
        .eq('customer_id', customer.id)
        .order('created_at', { ascending: false }),
    ]);

    return NextResponse.json({ customer, pointsBalance, ledger: ledger ?? [] });
  }

  const { data: customers, error } = await supabase
    .from('customers')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const enriched = await Promise.all(
    (customers ?? []).map(async (c) => ({
      ...c,
      pointsBalance: await getAvailablePointsBalance(c.id, supabase),
    }))
  );

  return NextResponse.json({ customers: enriched });
}
