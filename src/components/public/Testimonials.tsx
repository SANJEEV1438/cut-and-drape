'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import type { Testimonial } from '@/types/database';

export function Testimonials({ testimonials }: { testimonials: Testimonial[] }) {
  const t = useTranslations();
  const shouldReduceMotion = useReducedMotion();

  if (testimonials.length === 0) return null;

  return (
    <section className="border-y border-[var(--border-gold)] bg-[#16090D]">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-6">
        <div className="max-w-xl">
          <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent-gold)]">
            Cut & Drape
          </p>
          <h2 className="font-display mt-2 text-3xl font-medium text-[var(--text-cream)] sm:text-4xl">
            {t('home.testimonialsTitle')}
          </h2>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            {t('home.testimonialsSubtitle')}
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {testimonials.map((item, idx) => (
            <motion.blockquote
              key={item.id}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.6, delay: idx * 0.06 }}
              className="flex flex-col justify-between rounded-xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-6"
            >
              <p className="font-display text-xl italic leading-relaxed text-[var(--text-cream)]/95">
                “{item.quote}”
              </p>
              <footer className="mt-6 flex items-center gap-3 border-t border-[var(--border-gold)]/40 pt-4">
                {item.photo_path ? (
                  <div className="relative h-10 w-10 overflow-hidden rounded-full border border-[var(--border-gold)]">
                    <Image
                      src={item.photo_path}
                      alt={item.customer_name}
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-gold)] bg-[var(--bg-maroon)] font-display text-sm text-[var(--accent-gold)]">
                    {item.customer_name.charAt(0)}
                  </div>
                )}
                <span className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--accent-gold)]">
                  {item.customer_name}
                </span>
              </footer>
            </motion.blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
