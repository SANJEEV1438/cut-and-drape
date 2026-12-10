import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { CustomRequestForm } from '@/components/public/CustomRequestForm';
import { getShopSettings } from '@/lib/data';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return {
    title: t('request.title'),
    description: t('request.subtitle'),
  };
}

export default async function RequestPage() {
  const [t, settings] = await Promise.all([getTranslations(), getShopSettings()]);

  return (
    <div className="mx-auto max-w-3xl px-5 py-14 sm:px-6 sm:py-20">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent-gold)]">
          {settings.business_name}
        </p>
        <h1 className="font-display mt-2 text-4xl font-medium text-[var(--text-cream)] sm:text-5xl">
          {t('request.title')}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
          {t('request.subtitle')}
        </p>
      </div>

      <div className="mt-10">
        <CustomRequestForm shopPhone={settings.phone} />
      </div>
    </div>
  );
}
