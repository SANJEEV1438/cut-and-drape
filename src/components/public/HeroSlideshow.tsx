'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MessageCircle, ArrowRight } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { buildWhatsAppUrl, isShopOpenNow } from '@/lib/constants';
import type { Design, ShopSettings } from '@/types/database';

interface HeroSlideshowProps {
  designs: Design[];
  settings: ShopSettings;
}

export function HeroSlideshow({ designs, settings }: HeroSlideshowProps) {
  const t = useTranslations();
  const locale = useLocale();
  const shouldReduceMotion = useReducedMotion();
  const prefix = locale === 'ta' ? '/ta' : '';

  const slides = designs
    .map((d) => ({
      id: d.id,
      title: d.title,
      src: d.images?.[0]?.storage_path || '/placeholders/design-1.svg',
    }))
    .slice(0, 5);

  const [index, setIndex] = useState(0);
  const openNow = isShopOpenNow(settings.open_time, settings.close_time);

  useEffect(() => {
    if (slides.length <= 1 || shouldReduceMotion) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [slides.length, shouldReduceMotion]);

  const currentSlide = slides[index] ?? {
    id: 'fallback',
    title: 'Cut & Drape',
    src: '/placeholders/design-1.svg',
  };

  return (
    <section className="relative flex min-h-[88svh] items-end overflow-hidden bg-[#12080B] pb-14 pt-20 sm:items-center sm:pb-0 sm:pt-0">
      {/* Background Slideshow (transform + opacity only) */}
      <div className="pointer-events-none absolute inset-0">
        <AnimatePresence mode="sync">
          <motion.div
            key={currentSlide.id}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 1.04 }}
            animate={{ opacity: 0.55, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <Image
              src={currentSlide.src}
              alt={currentSlide.title}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-t from-[#12080B] via-[#12080B]/70 to-[#12080B]/40" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#12080B]/90 via-[#12080B]/55 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-6">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl"
        >
          {/* Open / Hours badge */}
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--border-gold)] bg-[#1B0B10]/85 px-3.5 py-1.5 text-xs tracking-wide text-[var(--text-cream)] backdrop-blur-sm">
            {openNow && (
              <>
                <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                <span>{t('status.openNow')}</span>
                <span className="text-[var(--text-muted)]">·</span>
              </>
            )}
            <span className="text-[var(--text-muted)]">{t('status.hours')}</span>
          </div>

          <p className="text-xs uppercase tracking-[0.26em] text-[var(--accent-gold)]">
            {t('home.eyebrow')}
          </p>

          <h1 className="font-display mt-3 text-4xl font-medium leading-[1.08] tracking-tight text-[var(--text-cream)] sm:text-6xl lg:text-7xl">
            {t('home.headline')}
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
            {t('home.subheadline')}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href={buildWhatsAppUrl(settings.phone, t('common.whatsappPrefill'))}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-gold)] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#12080B] transition-opacity duration-300 hover:opacity-90"
            >
              <MessageCircle className="h-4 w-4" />
              {t('common.whatsapp')}
            </a>

            <Link
              href={`${prefix}/gallery`}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-gold)] bg-[#1B0B10]/70 px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-cream)] transition-colors duration-300 hover:border-[var(--accent-gold)] hover:bg-[var(--bg-maroon)]/60"
            >
              {t('home.exploreGallery')}
              <ArrowRight className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
            </Link>

            <Link
              href={`${prefix}/services`}
              className="px-3 py-2 text-xs uppercase tracking-[0.16em] text-[var(--accent-gold)] underline decoration-[var(--accent-gold)]/50 underline-offset-4 hover:text-[var(--text-cream)]"
            >
              {t('home.viewServices')}
            </Link>
          </div>
        </motion.div>

        {/* Slide indicators */}
        {slides.length > 1 && (
          <div className="mt-10 flex items-center gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`View slide ${i + 1}`}
                className={`h-1 rounded-full transition-all duration-500 ${
                  i === index
                    ? 'w-8 bg-[var(--accent-gold)]'
                    : 'w-2.5 bg-[var(--text-cream)]/25 hover:bg-[var(--text-cream)]/50'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
