'use client';

import { RefreshCw, WifiOff } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import type { Design } from '@/types/database';

export default function OfflinePage() {
  const t = useTranslations();
  const [cachedDesigns, setCachedDesigns] = useState<Design[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('cd_cached_gallery');
      if (raw) {
        setCachedDesigns(JSON.parse(raw));
      }
    } catch {
      // ignore
    }
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-5 py-16 sm:px-6">
      <div className="rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-8 text-center">
        <WifiOff className="mx-auto h-10 w-10 text-[var(--accent-gold)]" />
        <h1 className="font-display mt-4 text-3xl text-[var(--text-cream)] sm:text-4xl">
          {t('offline.title')}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-muted)]">
          {t('offline.subtitle')}
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--accent-gold)] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#12080B]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          {t('offline.retry')}
        </button>
      </div>

      {cachedDesigns.length > 0 && (
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {cachedDesigns.map((d) => (
            <div
              key={d.id}
              className="overflow-hidden rounded-xl border border-[var(--border-gold)] bg-[var(--bg-surface)]"
            >
              <div className="relative aspect-[4/5]">
                <Image
                  src={d.images?.[0]?.storage_path || '/placeholders/design-1.svg'}
                  alt={d.title}
                  fill
                  sizes="50vw"
                  className="object-cover"
                />
              </div>
              <p className="font-display p-3 text-base text-[var(--text-cream)]">{d.title}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
