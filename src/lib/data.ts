import {
  FALLBACK_ABOUT,
  FALLBACK_DESIGNS,
  FALLBACK_DESIGN_CATEGORIES,
  FALLBACK_PRICE_ITEMS,
  FALLBACK_SERVICE_CATEGORIES,
  FALLBACK_SETTINGS,
  FALLBACK_TESTIMONIALS,
} from '@/lib/fallback-data';
import { createServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/server';
import type {
  AboutContent,
  Category,
  Design,
  PriceItem,
  ShopSettings,
  Testimonial,
} from '@/types/database';

export function resolveStorageUrl(bucket: string, path: string | null | undefined): string {
  if (!path) return '/placeholders/design-1.svg';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
    return path;
  }
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base || base.includes('your-project')) return path;
  return `${base}/storage/v1/object/public/${bucket}/${path}`;
}

export async function getShopSettings(): Promise<ShopSettings> {
  if (!isSupabaseConfigured()) return FALLBACK_SETTINGS;
  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from('shop_settings')
      .select('*')
      .eq('id', 1)
      .single();
    if (error || !data) return FALLBACK_SETTINGS;
    return data as ShopSettings;
  } catch {
    return FALLBACK_SETTINGS;
  }
}

export async function getServicesWithPrices(): Promise<{
  categories: Category[];
  items: PriceItem[];
}> {
  if (!isSupabaseConfigured()) {
    return {
      categories: FALLBACK_SERVICE_CATEGORIES,
      items: FALLBACK_PRICE_ITEMS,
    };
  }
  try {
    const supabase = await createServerSupabaseClient();
    const [{ data: cats }, { data: items }] = await Promise.all([
      supabase
        .from('categories')
        .select('*')
        .eq('kind', 'service')
        .order('sort_order', { ascending: true }),
      supabase
        .from('price_items')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true }),
    ]);

    return {
      categories: (cats && cats.length > 0 ? cats : FALLBACK_SERVICE_CATEGORIES) as Category[],
      items: (items && items.length > 0 ? items : FALLBACK_PRICE_ITEMS) as PriceItem[],
    };
  } catch {
    return {
      categories: FALLBACK_SERVICE_CATEGORIES,
      items: FALLBACK_PRICE_ITEMS,
    };
  }
}

export async function getPublicDesigns(): Promise<{
  categories: Category[];
  designs: Design[];
}> {
  if (!isSupabaseConfigured()) {
    return {
      categories: FALLBACK_DESIGN_CATEGORIES,
      designs: FALLBACK_DESIGNS,
    };
  }
  try {
    const supabase = await createServerSupabaseClient();
    const [{ data: cats }, { data: designs }] = await Promise.all([
      supabase
        .from('categories')
        .select('*')
        .eq('kind', 'design')
        .order('sort_order', { ascending: true }),
      supabase
        .from('designs')
        .select('*, category:categories(*), images:design_images(*)')
        .eq('show_in_gallery', true)
        .order('is_featured', { ascending: false })
        .order('featured_order', { ascending: true })
        .order('created_at', { ascending: false }),
    ]);

    return {
      categories: (cats && cats.length > 0 ? cats : FALLBACK_DESIGN_CATEGORIES) as Category[],
      designs: (designs && designs.length > 0 ? designs : FALLBACK_DESIGNS) as Design[],
    };
  } catch {
    return {
      categories: FALLBACK_DESIGN_CATEGORIES,
      designs: FALLBACK_DESIGNS,
    };
  }
}

export async function getDesignBySlug(slug: string): Promise<Design | null> {
  if (!isSupabaseConfigured()) {
    return FALLBACK_DESIGNS.find((d) => d.slug === slug || d.id === slug) ?? null;
  }
  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from('designs')
      .select('*, category:categories(*), images:design_images(*)')
      .eq('slug', slug)
      .eq('show_in_gallery', true)
      .single();

    if (error || !data) {
      return FALLBACK_DESIGNS.find((d) => d.slug === slug || d.id === slug) ?? null;
    }
    return data as Design;
  } catch {
    return FALLBACK_DESIGNS.find((d) => d.slug === slug || d.id === slug) ?? null;
  }
}

export async function getVisibleTestimonials(): Promise<Testimonial[]> {
  if (!isSupabaseConfigured()) return FALLBACK_TESTIMONIALS;
  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from('testimonials')
      .select('*')
      .eq('is_visible', true)
      .order('sort_order', { ascending: true });
    if (error || !data) return FALLBACK_TESTIMONIALS;
    return data as Testimonial[];
  } catch {
    return FALLBACK_TESTIMONIALS;
  }
}

export async function getAboutContent(): Promise<AboutContent> {
  if (!isSupabaseConfigured()) return FALLBACK_ABOUT;
  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from('about_content')
      .select('*')
      .eq('id', 1)
      .single();
    if (error || !data) return FALLBACK_ABOUT;
    return data as AboutContent;
  } catch {
    return FALLBACK_ABOUT;
  }
}
