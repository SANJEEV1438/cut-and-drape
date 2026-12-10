'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Search } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import type { Category, Design } from '@/types/database';

interface GalleryGridProps {
  categories: Category[];
  designs: Design[];
}

export function GalleryGrid({ categories, designs }: GalleryGridProps) {
  const t = useTranslations();
  const locale = useLocale();
  const shouldReduceMotion = useReducedMotion();
  const prefix = locale === 'ta' ? '/ta' : '';

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [query, setQuery] = useState('');

  // Cache designs in localStorage for offline gallery fallback
  useEffect(() => {
    try {
      localStorage.setItem('cd_cached_gallery', JSON.stringify(designs.slice(0, 24)));
    } catch {
      // ignore storage quota errors
    }
  }, [designs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return designs.filter((d) => {
      if (selectedCategory !== 'all' && d.category_id !== selectedCategory) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        (d.fabric?.toLowerCase().includes(q) ?? false) ||
        (d.thread_details?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [designs, selectedCategory, query]);

  return (
    <div>
      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`rounded-full px-4 py-2 text-xs uppercase tracking-[0.14em] transition-colors ${
              selectedCategory === 'all'
                ? 'bg-[var(--accent-gold)] font-semibold text-[#12080B]'
                : 'border border-[var(--border-gold)] text-[var(--text-cream)]/80 hover:border-[var(--accent-gold)]'
            }`}
          >
            {t('gallery.allCategories')}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-full px-4 py-2 text-xs uppercase tracking-[0.14em] transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-[var(--accent-gold)] font-semibold text-[#12080B]'
                  : 'border border-[var(--border-gold)] text-[var(--text-cream)]/80 hover:border-[var(--accent-gold)]'
              }`}
            >
              {locale === 'ta' ? cat.name_ta : cat.name_en}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--accent-gold)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('gallery.searchPlaceholder')}
            className="w-full rounded-full border border-[var(--border-gold)] bg-[var(--bg-surface)] py-2.5 pl-10 pr-4 text-sm text-[var(--text-cream)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-gold)] focus:outline-none"
          />
        </div>
      </div>

      {/* Masonry Layout */}
      {filtered.length === 0 ? (
        <p className="py-16 text-center text-sm text-[var(--text-muted)]">{t('gallery.empty')}</p>
      ) : (
        <div className="mt-10 columns-2 gap-4 space-y-4 sm:gap-6 sm:space-y-6 lg:columns-3">
          {filtered.map((design, idx) => {
            const imgSrc = design.images?.[0]?.storage_path || '/placeholders/design-1.svg';
            return (
              <motion.div
                key={design.id}
                layoutId={shouldReduceMotion ? undefined : `design-card-${design.id}`}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-30px' }}
                transition={{ duration: 0.6, delay: Math.min(idx * 0.05, 0.3) }}
                className="break-inside-avoid"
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
                      sizes="(max-width: 640px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-3.5 sm:p-4">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[var(--accent-gold)]">
                      {locale === 'ta'
                        ? design.category?.name_ta || ''
                        : design.category?.name_en || ''}
                    </p>
                    <h2 className="font-display mt-1 text-lg font-medium text-[var(--text-cream)] sm:text-xl">
                      {design.title}
                    </h2>
                    {design.fabric && (
                      <p className="mt-1 line-clamp-1 text-xs text-[var(--text-muted)]">
                        {design.fabric}
                      </p>
                    )}
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
