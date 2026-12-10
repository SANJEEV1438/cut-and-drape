import { NextResponse } from 'next/server';
import { FALLBACK_SETTINGS } from '@/lib/fallback-data';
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
    return NextResponse.json({ settings: FALLBACK_SETTINGS });
  }

  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.from('shop_settings').select('*').eq('id', 1).single();
  return NextResponse.json({ settings: data ?? FALLBACK_SETTINGS });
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
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: true, mode: 'local-preview', settings: body });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('shop_settings')
    .upsert({
      id: 1,
      business_name: body.business_name || 'Cut & Drape',
      phone: body.phone || '9629600878',
      open_time: body.open_time || '09:00',
      close_time: body.close_time || '17:00',
      address_url: body.address_url || 'https://maps.app.goo.gl/sihBih93fbV3PUJy6',
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, settings: data });
}
