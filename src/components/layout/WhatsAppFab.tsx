'use client';

import { MessageCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { buildWhatsAppUrl } from '@/lib/constants';

export function WhatsAppFab({ phone }: { phone: string }) {
  const t = useTranslations();

  return (
    <a
      href={buildWhatsAppUrl(phone, t('common.whatsappPrefill'))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('common.whatsapp')}
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-[var(--accent-gold)]/70 bg-[var(--bg-maroon)] px-4 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-cream)] shadow-lg shadow-black/50 transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98]"
    >
      <MessageCircle className="h-4 w-4 text-[var(--accent-gold)]" />
      <span className="hidden sm:inline">{t('common.whatsapp')}</span>
    </a>
  );
}
