'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { isShopOpenNow } from '@/lib/constants';

export function OpenStatus({
  openTime,
  closeTime,
  showHours = false,
}: {
  openTime: string;
  closeTime: string;
  showHours?: boolean;
}) {
  const t = useTranslations();
  const [openNow, setOpenNow] = useState(() => isShopOpenNow(openTime, closeTime));

  useEffect(() => {
    const timer = setInterval(() => {
      setOpenNow(isShopOpenNow(openTime, closeTime));
    }, 60_000);
    return () => clearInterval(timer);
  }, [openTime, closeTime]);

  if (!openNow && !showHours) return null;

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-gold)] bg-[var(--bg-surface)] px-3 py-1 text-xs tracking-wide text-[var(--text-cream)]"
      title={t('status.hours')}
    >
      {openNow && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />}
      {openNow && <span>{t('status.openNow')}</span>}
      {showHours && (
        <span className="text-[var(--text-muted)]">
          {openNow ? `· ${t('status.hours')}` : t('status.hours')}
        </span>
      )}
    </span>
  );
}
