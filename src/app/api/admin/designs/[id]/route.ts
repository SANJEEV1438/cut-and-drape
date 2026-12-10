import { NextResponse } from 'next/server';
import { createServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { assertAdminApi } from '@/lib/supabase/session';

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
    return NextResponse.json({ ok: true, mode: 'local-preview', id, updates: body });
  }

  const supabase = await createServerSupabaseClient();

  const allowed: Record<string, unknown> = {};
  for (const key of [
    'title',
    'category_id',
    'fabric',
    'thread_details',
    'time_taken',
    'completion_date',
    'price',
    'customer_name',
    'show_in_gallery',
    'is_featured',
    'featured_order',
  ]) {
    if (key in body) allowed[key] = body[key];
  }
  allowed.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from('designs')
    .update(allowed)
    .eq('id', id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, design: data });
}

export async function DELETE(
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
    return NextResponse.json({ ok: true, mode: 'local-preview', id });
  }

  const supabase = await createServerSupabaseClient();

  const { error } = await supabase.from('designs').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
