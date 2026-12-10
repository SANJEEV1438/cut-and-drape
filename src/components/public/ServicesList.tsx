'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useLocale } from 'next-intl';
import type { Category, PriceItem } from '@/types/database';

interface ServicesListProps {
  categories: Category[];
  items: PriceItem[];
}

export function ServicesList({ categories, items }: ServicesListProps) {
  const locale = useLocale();
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="space-y-10">
      {categories.map((cat, idx) => {
        const catItems = items.filter((i) => i.category_id === cat.id);
        if (catItems.length === 0) return null;

        return (
          <motion.section
            key={cat.id}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.5, delay: idx * 0.04 }}
            className="rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-5 sm:p-8"
          >
            <div className="border-b border-[var(--border-gold)]/50 pb-4">
              <h2 className="font-display text-2xl font-medium text-[var(--text-cream)] sm:text-3xl">
                {locale === 'ta' ? cat.name_ta : cat.name_en}
              </h2>
              <p className="mt-1 text-xs tracking-wide text-[var(--accent-gold)]">
                {locale === 'ta' ? cat.name_en : cat.name_ta}
              </p>
            </div>

            <div className="divide-y divide-[var(--border-gold)]/25">
              {catItems.map((item) => (
                <div key={item.id} className="py-4">
                  <p className="text-base font-medium text-[var(--text-cream)]">
                    {locale === 'ta' ? item.name_ta : item.name_en}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    {locale === 'ta' ? item.name_en : item.name_ta}
                  </p>
                </div>
              ))}
            </div>
          </motion.section>
        );
      })}
    </div>
  );
}
