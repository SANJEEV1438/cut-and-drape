import { NextResponse } from 'next/server';
import { getLocalStore } from '@/lib/billing/local-store';
import { resolveStorageUrl } from '@/lib/data';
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
    const store = getLocalStore();
    return NextResponse.json({ enquiries: store.enquiries });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('enquiries')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const enquiries = (data ?? []).map((enq) => ({
    ...enq,
    reference_photo_path: enq.reference_photo_path
      ? resolveStorageUrl('enquiries', enq.reference_photo_path)
      : null,
  }));

  return NextResponse.json({ enquiries });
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
  const { id, status } = body;
  if (!id || !['new', 'contacted', 'done'].includes(status)) {
    return NextResponse.json({ error: 'Invalid enquiry update' }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    const store = getLocalStore();
    const target = store.enquiries.find((e) => e.id === id);
    if (target) target.status = status;
    return NextResponse.json({ ok: true, mode: 'local-preview', enquiry: target });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('enquiries')
    .update({ status })
    .eq('id', id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, enquiry: data });
}
