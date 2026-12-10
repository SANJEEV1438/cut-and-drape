import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { GalleryGrid } from '@/components/public/GalleryGrid';
import { getPublicDesigns } from '@/lib/data';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return {
    title: t('gallery.title'),
    description: t('gallery.subtitle'),
  };
}

export default async function GalleryPage() {
  const [t, { categories, designs }] = await Promise.all([
    getTranslations(),
    getPublicDesigns(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-20">
      <div className="max-w-2xl">
        <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent-gold)]">
          Cut & Drape
        </p>
        <h1 className="font-display mt-2 text-4xl font-medium text-[var(--text-cream)] sm:text-5xl">
          {t('gallery.title')}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
          {t('gallery.subtitle')}
        </p>
      </div>

      <div className="mt-10">
        <GalleryGrid categories={categories} designs={designs} />
      </div>
    </div>
  );
}
