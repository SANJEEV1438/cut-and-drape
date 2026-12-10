'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight, MessageCircle, X, ZoomIn } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { buildWhatsAppUrl, formatRupees } from '@/lib/constants';
import type { Design } from '@/types/database';

interface DesignDetailProps {
  design: Design;
  phone: string;
}

export function DesignDetail({ design, phone }: DesignDetailProps) {
  const t = useTranslations();
  const locale = useLocale();
  const shouldReduceMotion = useReducedMotion();
  const prefix = locale === 'ta' ? '/ta' : '';

  const images =
    design.images && design.images.length > 0
      ? design.images.map((img) => img.storage_path)
      : ['/placeholders/design-1.svg'];

  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const prev = () => setActiveIndex((i) => (i - 1 + images.length) % images.length);
  const next = () => setActiveIndex((i) => (i + 1) % images.length);

  const whatsappUrl = buildWhatsAppUrl(
    phone,
    t('common.orderPrefill', { title: design.title })
  );

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-6 sm:py-16">
      <Link
        href={`${prefix}/gallery`}
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[var(--accent-gold)] hover:text-[var(--text-cream)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {t('common.backToGallery')}
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        <motion.div
          layoutId={shouldReduceMotion ? undefined : `design-card-${design.id}`}
          className="lg:col-span-7"
        >
          <div className="group relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)]">
            <Image
              src={images[activeIndex]}
              alt={`${design.title} — photo ${activeIndex + 1}`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover"
            />
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Open fullscreen lightbox"
              className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-[var(--border-gold)] bg-[#12080B]/80 px-3.5 py-2 text-xs text-[var(--text-cream)] backdrop-blur-sm transition-opacity hover:border-[var(--accent-gold)]"
            >
              <ZoomIn className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
              {t('common.zoom')}
            </button>
          </div>

          {images.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
              {images.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-lg border transition-opacity ${
                    idx === activeIndex
                      ? 'border-[var(--accent-gold)] opacity-100'
                      : 'border-[var(--border-gold)]/40 opacity-60 hover:opacity-100'
                  }`}
                >
                  <Image src={src} alt="" fill sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </motion.div>

        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent-gold)]">
              {locale === 'ta'
                ? design.category?.name_ta || ''
                : design.category?.name_en || ''}
            </p>
            <h1 className="font-display mt-2 text-3xl font-medium text-[var(--text-cream)] sm:text-4xl">
              {design.title}
            </h1>

            <div className="gold-rule my-6" />

            <dl className="space-y-4 text-sm">
              {design.fabric && (
                <div>
                  <dt className="text-xs uppercase tracking-[0.16em] text-[var(--accent-gold)]">
                    {t('gallery.fabric')}
                  </dt>
                  <dd className="mt-1 text-[var(--text-cream)]/90">{design.fabric}</dd>
                </div>
              )}
              {design.thread_details && (
                <div>
                  <dt className="text-xs uppercase tracking-[0.16em] text-[var(--accent-gold)]">
                    {t('gallery.threads')}
                  </dt>
                  <dd className="mt-1 leading-relaxed text-[var(--text-cream)]/90">
                    {design.thread_details}
                  </dd>
                </div>
              )}
              {design.time_taken && (
                <div>
                  <dt className="text-xs uppercase tracking-[0.16em] text-[var(--accent-gold)]">
                    {t('gallery.timeTaken')}
                  </dt>
                  <dd className="mt-1 text-[var(--text-cream)]/90">{design.time_taken}</dd>
                </div>
              )}
              {design.price !== null && (
                <div>
                  <dt className="text-xs uppercase tracking-[0.16em] text-[var(--accent-gold)]">
                    {t('gallery.estimate')}
                  </dt>
                  <dd className="font-display mt-1 text-2xl font-semibold text-[var(--accent-gold)]">
                    {formatRupees(design.price)}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          <div className="mt-8 pt-4">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2.5 rounded-full bg-[var(--accent-gold)] px-6 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#12080B] transition-opacity hover:opacity-90"
            >
              <MessageCircle className="h-4 w-4" />
              {t('common.orderThisDesign')}
            </a>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close lightbox"
              className="absolute right-4 top-4 z-10 rounded-full border border-[var(--border-gold)] bg-[#12080B] p-2.5 text-[var(--text-cream)]"
            >
              <X className="h-5 w-5" />
            </button>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous image"
                  className="absolute left-3 z-10 rounded-full border border-[var(--border-gold)] bg-[#12080B]/80 p-2.5 text-[var(--text-cream)]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next image"
                  className="absolute right-3 z-10 rounded-full border border-[var(--border-gold)] bg-[#12080B]/80 p-2.5 text-[var(--text-cream)]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            <motion.div
              key={activeIndex}
              drag={images.length > 1 ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={(_, info) => {
                if (info.offset.x < -60) next();
                if (info.offset.x > 60) prev();
              }}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="relative h-[82vh] w-full max-w-2xl touch-pan-y"
            >
              <Image
                src={images[activeIndex]}
                alt={design.title}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
