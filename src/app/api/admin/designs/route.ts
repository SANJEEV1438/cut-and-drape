import { NextResponse } from 'next/server';
import { FALLBACK_DESIGNS, FALLBACK_DESIGN_CATEGORIES } from '@/lib/fallback-data';
import { createUniqueSlug } from '@/lib/slug';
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
      categories: FALLBACK_DESIGN_CATEGORIES,
      designs: FALLBACK_DESIGNS,
      mode: 'local-preview',
    });
  }

  const supabase = await createServerSupabaseClient();
  const [{ data: categories }, { data: designs, error }] = await Promise.all([
    supabase
      .from('categories')
      .select('*')
      .eq('kind', 'design')
      .order('sort_order', { ascending: true }),
    supabase
      .from('designs')
      .select('*, category:categories(*), images:design_images(*)')
      .order('is_featured', { ascending: false })
      .order('featured_order', { ascending: true })
      .order('created_at', { ascending: false }),
  ]);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    categories: categories ?? [],
    designs: designs ?? [],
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
  try {
    const body = await request.json();
    const {
      title,
      category_id,
      fabric,
      thread_details,
      time_taken,
      completion_date,
      price,
      customer_name,
      show_in_gallery = true,
      is_featured = false,
      images = [],
    } = body;

    if (!title || !String(title).trim()) {
      return NextResponse.json({ error: 'Design title is required.' }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json({
        ok: true,
        mode: 'local-preview',
        design: {
          id: `local-${Date.now()}`,
          slug: createUniqueSlug(String(title)),
          title,
          category_id: category_id || null,
          fabric: fabric || null,
          thread_details: thread_details || null,
          time_taken: time_taken || null,
          completion_date: completion_date || null,
          price: price ? Number(price) : null,
          customer_name: customer_name || null,
          show_in_gallery: Boolean(show_in_gallery),
          is_featured: Boolean(is_featured),
          featured_order: 0,
          created_at: new Date().toISOString(),
          images: (images as Array<{ dataUrl: string; bgRemoved: boolean }>).map((img, i) => ({
            id: `img-${Date.now()}-${i}`,
            design_id: 'local',
            storage_path: img.dataUrl,
            bg_removed: img.bgRemoved,
            sort_order: i + 1,
          })),
        },
      });
    }

    const supabase = await createServerSupabaseClient();

    const { data: design, error: insertErr } = await supabase
      .from('designs')
      .insert({
        slug: createUniqueSlug(String(title)),
        title: String(title).trim(),
        category_id: category_id || null,
        fabric: fabric || null,
        thread_details: thread_details || null,
        time_taken: time_taken || null,
        completion_date: completion_date || null,
        price: price !== undefined && price !== '' && price !== null ? Number(price) : null,
        customer_name: customer_name || null,
        show_in_gallery: Boolean(show_in_gallery),
        is_featured: Boolean(is_featured),
      })
      .select()
      .single();

    if (insertErr || !design) {
      return NextResponse.json(
        { error: insertErr?.message || 'Failed to create design' },
        { status: 500 }
      );
    }

    // Upload WebP images to Supabase Storage 'designs' bucket
    const uploadedImages: Array<{
      design_id: string;
      storage_path: string;
      bg_removed: boolean;
      sort_order: number;
    }> = [];

    for (let i = 0; i < images.length; i++) {
      const img = images[i] as { dataUrl: string; bgRemoved: boolean };
      const base64 = img.dataUrl.split(',')[1];
      if (!base64) continue;
      const buffer = Buffer.from(base64, 'base64');
      const filePath = `${design.id}/${Date.now()}-${i}.webp`;
      const { error: uploadErr } = await supabase.storage
        .from('designs')
        .upload(filePath, buffer, { contentType: 'image/webp' });

      if (!uploadErr) {
        uploadedImages.push({
          design_id: design.id,
          storage_path: filePath,
          bg_removed: Boolean(img.bgRemoved),
          sort_order: i + 1,
        });
      }
    }

    if (uploadedImages.length > 0) {
      await supabase.from('design_images').insert(uploadedImages);
    }

    return NextResponse.json({ ok: true, design });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save design' },
      { status: 500 }
    );
  }
}
