import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Image from 'next/image';
import { getAboutContent, resolveStorageUrl } from '@/lib/data';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return {
    title: t('about.title'),
    description: t('about.subtitle'),
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const [t, about] = await Promise.all([getTranslations(), getAboutContent()]);

  const story = locale === 'ta' ? about.story_ta : about.story_en;
  const portraitSrc = resolveStorageUrl('content', about.portrait_path || '/placeholders/portrait.svg');
  const workshopPhotos =
    about.workshop_photos && about.workshop_photos.length > 0
      ? about.workshop_photos.map((p) => resolveStorageUrl('content', p))
      : ['/placeholders/workshop-1.svg', '/placeholders/workshop-2.svg'];

  return (
    <div className="mx-auto max-w-5xl px-5 py-14 sm:px-6 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent-gold)]">
            Cut & Drape
          </p>
          <h1 className="font-display mt-2 text-4xl font-medium text-[var(--text-cream)] sm:text-5xl">
            {t('about.title')}
          </h1>
          <p className="mt-3 text-sm text-[var(--accent-gold)]">{t('about.subtitle')}</p>
          <div className="gold-rule my-6" />
          <p className="whitespace-pre-line text-base leading-relaxed text-[var(--text-cream)]/90">
            {story}
          </p>
        </div>

        <div className="lg:col-span-6">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)]">
            <Image
              src={portraitSrc}
              alt="Cut & Drape Atelier"
              fill
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>

      <section className="mt-20">
        <h2 className="font-display text-3xl font-medium text-[var(--text-cream)]">
          {t('about.workshopTitle')}
        </h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {workshopPhotos.map((src, idx) => (
            <div
              key={`${src}-${idx}`}
              className="relative aspect-[3/2] overflow-hidden rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)]"
            >
              <Image
                src={src}
                alt={`Cut & Drape workshop ${idx + 1}`}
                fill
                loading="lazy"
                sizes="(max-width: 640px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
