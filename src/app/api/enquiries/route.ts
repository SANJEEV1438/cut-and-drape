import { NextResponse } from 'next/server';
import { getLocalStore } from '@/lib/billing/local-store';
import { createServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const customer_name = String(formData.get('customer_name') || '').trim();
    const phone = String(formData.get('phone') || '').trim();
    const description = String(formData.get('description') || '').trim();
    const preferred_date = String(formData.get('preferred_date') || '').trim() || null;
    const photo = formData.get('photo') as File | null;

    if (!customer_name || !phone || !description) {
      return NextResponse.json(
        { error: 'Name, phone, and description are required.' },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured()) {
      let reference_photo_path: string | null = null;
      if (photo && photo.size > 0) {
        const buffer = Buffer.from(await photo.arrayBuffer());
        const mime = photo.type || 'image/jpeg';
        reference_photo_path = `data:${mime};base64,${buffer.toString('base64')}`;
      }

      const store = getLocalStore();
      const enquiry = {
        id: `enq-${Date.now()}`,
        customer_name,
        phone,
        description,
        reference_photo_path,
        preferred_date,
        status: 'new' as const,
        created_at: new Date().toISOString(),
      };
      store.enquiries.unshift(enquiry);

      return NextResponse.json({
        ok: true,
        mode: 'local-preview',
        enquiry,
        referencePhotoUrl: reference_photo_path,
      });
    }

    const supabase = await createServerSupabaseClient();
    let reference_photo_path: string | null = null;
    let referencePhotoUrl: string | null = null;

    if (photo && photo.size > 0) {
      const ext = photo.name.split('.').pop() || 'jpg';
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const buffer = Buffer.from(await photo.arrayBuffer());
      const { error: uploadErr } = await supabase.storage
        .from('enquiries')
        .upload(fileName, buffer, { contentType: photo.type || 'image/jpeg' });

      if (!uploadErr) {
        reference_photo_path = fileName;
        const { data: pub } = supabase.storage.from('enquiries').getPublicUrl(fileName);
        referencePhotoUrl = pub?.publicUrl ?? null;
      }
    }

    const { data: enquiry, error } = await supabase
      .from('enquiries')
      .insert({
        customer_name,
        phone,
        description,
        preferred_date,
        reference_photo_path,
        status: 'new',
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, enquiry, referencePhotoUrl });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save enquiry' },
      { status: 500 }
    );
  }
}
