'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import type { Design } from '@/types/database';

export function FeaturedGallery({ designs }: { designs: Design[] }) {
  const t = useTranslations();
  const locale = useLocale();
  const shouldReduceMotion = useReducedMotion();
  const prefix = locale === 'ta' ? '/ta' : '';

  const featured = designs.filter((d) => d.is_featured).slice(0, 4);
  const items = featured.length > 0 ? featured : designs.slice(0, 4);

  return (
    <section className="mx-auto max-w-6xl px-5 py-20 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent-gold)]">
            {t('nav.gallery')}
          </p>
          <h2 className="font-display mt-2 text-3xl font-medium text-[var(--text-cream)] sm:text-4xl">
            {t('home.featuredTitle')}
          </h2>
          <p className="mt-2 text-sm text-[var(--text-muted)]">{t('home.featuredSubtitle')}</p>
        </div>

        <Link
          href={`${prefix}/gallery`}
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[var(--accent-gold)] hover:text-[var(--text-cream)]"
        >
          {t('common.viewAll')}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {items.map((design, idx) => {
          const imgSrc = design.images?.[0]?.storage_path || '/placeholders/design-1.svg';
          return (
            <motion.div
              key={design.id}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.7, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              <Link
                href={`${prefix}/gallery/${design.slug}`}
                className="group block overflow-hidden rounded-xl border border-[var(--border-gold)] bg-[var(--bg-surface)]"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden">
                  <Image
                    src={imgSrc}
                    alt={design.title}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-3.5 sm:p-4">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[var(--accent-gold)]">
                    {locale === 'ta'
                      ? design.category?.name_ta || ''
                      : design.category?.name_en || ''}
                  </p>
                  <h3 className="font-display mt-1 line-clamp-1 text-lg font-medium text-[var(--text-cream)]">
                    {design.title}
                  </h3>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
