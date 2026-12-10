import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ServicesList } from '@/components/public/ServicesList';
import { getServicesWithPrices } from '@/lib/data';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return {
    title: t('services.title'),
    description: t('services.subtitle'),
  };
}

export default async function ServicesPage() {
  const [t, { categories, items }] = await Promise.all([
    getTranslations(),
    getServicesWithPrices(),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-5 py-14 sm:px-6 sm:py-20">
      <div className="max-w-2xl">
        <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent-gold)]">
          Cut & Drape
        </p>
        <h1 className="font-display mt-2 text-4xl font-medium text-[var(--text-cream)] sm:text-5xl">
          {t('services.title')}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
          {t('services.subtitle')}
        </p>
      </div>

      <div className="mt-10">
        <ServicesList categories={categories} items={items} />
      </div>
    </div>
  );
}
