import { NextResponse } from 'next/server';
import { FALLBACK_ABOUT, FALLBACK_TESTIMONIALS } from '@/lib/fallback-data';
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
      testimonials: FALLBACK_TESTIMONIALS,
      about: FALLBACK_ABOUT,
    });
  }

  const supabase = await createServerSupabaseClient();
  const [{ data: testimonials }, { data: about }] = await Promise.all([
    supabase.from('testimonials').select('*').order('sort_order', { ascending: true }),
    supabase.from('about_content').select('*').eq('id', 1).single(),
  ]);

  return NextResponse.json({
    testimonials: testimonials ?? [],
    about: about ?? FALLBACK_ABOUT,
  });
}

export async function POST(request: Request) {
  const auth = await assertAdminApi();
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.status === 401 ? 'Unauthorized' : 'Forbidden' },
      { status: auth.status }
    );
  }
  const body = await request.json();
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: true, mode: 'local-preview', testimonial: { id: `t-${Date.now()}`, ...body } });
  }

  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from('testimonials')
    .insert({
      customer_name: body.customer_name,
      quote: body.quote,
      photo_path: body.photo_path || null,
      is_visible: body.is_visible !== false,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, testimonial: data });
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
    return NextResponse.json({ ok: true, mode: 'local-preview' });
  }

  const supabase = await createServerSupabaseClient();

  if (body.kind === 'about') {
    const { data, error } = await supabase
      .from('about_content')
      .upsert({
        id: 1,
        story_en: body.story_en,
        story_ta: body.story_ta,
        portrait_path: body.portrait_path || null,
        workshop_photos: body.workshop_photos || [],
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, about: data });
  }

  const { data, error } = await supabase
    .from('testimonials')
    .update({
      customer_name: body.customer_name,
      quote: body.quote,
      is_visible: Boolean(body.is_visible),
    })
    .eq('id', body.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, testimonial: data });
}

export async function DELETE(request: Request) {
  const auth = await assertAdminApi();
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.status === 401 ? 'Unauthorized' : 'Forbidden' },
      { status: auth.status }
    );
  }
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: true, mode: 'local-preview' });
  }

  const supabase = await createServerSupabaseClient();

  const { error } = await supabase.from('testimonials').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
