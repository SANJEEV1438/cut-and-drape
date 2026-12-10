import { NextResponse } from 'next/server';
import { FALLBACK_PRICE_ITEMS, FALLBACK_SERVICE_CATEGORIES } from '@/lib/fallback-data';
import { createServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { assertAdminApi } from '@/lib/supabase/session';

export async function GET() {
  const auth = await assertAdminApi();
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.status === 401 ? 'Unauthorized' : 'Forbidden' },
      { status: auth.status }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      categories: FALLBACK_SERVICE_CATEGORIES,
      items: FALLBACK_PRICE_ITEMS,
    });
  }

  const supabase = await createServerSupabaseClient();
  const [{ data: categories }, { data: items }] = await Promise.all([
    supabase
      .from('categories')
      .select('*')
      .eq('kind', 'service')
      .order('sort_order', { ascending: true }),
    supabase.from('price_items').select('*').order('sort_order', { ascending: true }),
  ]);

  return NextResponse.json({
    categories: categories ?? [],
    items: items ?? [],
  });
}

export async function PATCH(request: Request) {
  const auth = await assertAdminApi();
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.status === 401 ? 'Unauthorized' : 'Forbidden' },
      { status: auth.status }
    );
  }

  const body = await request.json();
  const { id, name_en, name_ta, min_price, max_price, open_ended, is_active } = body;

  if (!id) return NextResponse.json({ error: 'Item id required' }, { status: 400 });

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: true, mode: 'local-preview' });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('price_items')
    .update({
      name_en,
      name_ta,
      min_price: Number(min_price) || 0,
      max_price: max_price !== null && max_price !== '' ? Number(max_price) : null,
      open_ended: Boolean(open_ended),
      is_active: is_active !== undefined ? Boolean(is_active) : true,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, item: data });
}
