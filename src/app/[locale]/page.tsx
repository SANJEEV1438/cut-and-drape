import type { Metadata } from 'next';
import { MapPin, MessageCircle, Scissors } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { FeaturedGallery } from '@/components/public/FeaturedGallery';
import { HeroSlideshow } from '@/components/public/HeroSlideshow';
import { Testimonials } from '@/components/public/Testimonials';
import { buildWhatsAppUrl } from '@/lib/constants';
import { getPublicDesigns, getShopSettings, getVisibleTestimonials } from '@/lib/data';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return {
    title: `Cut & Drape — ${t('home.eyebrow')}`,
    description: t('home.subheadline'),
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const prefix = locale === 'ta' ? '/ta' : '';
  const [t, settings, { designs }, testimonials] = await Promise.all([
    getTranslations(),
    getShopSettings(),
    getPublicDesigns(),
    getVisibleTestimonials(),
  ]);

  return (
    <div>
      <HeroSlideshow designs={designs} settings={settings} />

      <FeaturedGallery designs={designs} />

      <Testimonials testimonials={testimonials} />

      {/* Visit / Custom Request CTA Strip */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-6">
        <div className="rounded-2xl border border-[var(--border-gold)] bg-gradient-to-br from-[#2C0B14] via-[#1B0B10] to-[#12080B] p-6 sm:p-12">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="min-w-0 max-w-xl">
              <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent-gold)]">
                {settings.business_name}
              </p>
              <h2 className="font-display mt-2 break-words text-2xl font-medium text-[var(--text-cream)] sm:text-4xl">
                {t('home.visitTitle')}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
                {t('home.visitSubtitle')}
              </p>
            </div>

            <div className="flex flex-wrap gap-3.5">
              <Link
                href={`${prefix}/request`}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-gold)] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#12080B] transition-opacity hover:opacity-90"
              >
                <Scissors className="h-4 w-4" />
                {t('common.customRequestCta')}
              </Link>
              <a
                href={settings.address_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-gold)] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-cream)] hover:border-[var(--accent-gold)]"
              >
                <MapPin className="h-4 w-4 text-[var(--accent-gold)]" />
                {t('common.getDirections')}
              </a>
              <a
                href={buildWhatsAppUrl(settings.phone)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-gold)] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-cream)] hover:border-[var(--accent-gold)]"
              >
                <MessageCircle className="h-4 w-4 text-[var(--accent-gold)]" />
                {settings.phone}
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
