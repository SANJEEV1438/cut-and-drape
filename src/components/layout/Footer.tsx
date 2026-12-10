'use client';

import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { MapPin, MessageCircle, Phone, Clock } from 'lucide-react';
import { buildWhatsAppUrl, isShopOpenNow } from '@/lib/constants';
import type { ShopSettings } from '@/types/database';

export function Footer({ settings }: { settings: ShopSettings }) {
  const t = useTranslations();
  const locale = useLocale();
  const prefix = locale === 'ta' ? '/ta' : '';
  const openNow = isShopOpenNow(settings.open_time, settings.close_time);

  return (
    <footer className="border-t border-[var(--border-gold)] bg-[#0D0507] text-[var(--text-cream)]">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <div className="inline-block">
              <p className="font-display text-3xl font-semibold tracking-[0.06em]">
                {settings.business_name}
              </p>
              <div className="mt-1 h-[1px] w-full bg-[var(--accent-gold)]/70" />
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
              {t('footer.tagline')}
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[var(--border-gold)] px-3 py-1 text-xs">
              <span
                className={`h-2 w-2 rounded-full ${
                  openNow ? 'bg-emerald-400' : 'bg-rose-400/80'
                }`}
              />
              <span>{openNow ? t('status.openNow') : t('status.closedNow')}</span>
            </div>
          </div>

          <div className="space-y-3 text-sm">
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--accent-gold)]">
              {t('contact.title')}
            </p>
            <div className="flex items-center gap-2.5 text-[var(--text-cream)]/90">
              <Phone className="h-4 w-4 text-[var(--accent-gold)]" />
              <a href={`tel:${settings.phone}`} className="hover:text-[var(--accent-gold)]">
                {settings.phone}
              </a>
            </div>
            <div className="flex items-center gap-2.5 text-[var(--text-cream)]/90">
              <MessageCircle className="h-4 w-4 text-[var(--accent-gold)]" />
              <a
                href={buildWhatsAppUrl(settings.phone)}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--accent-gold)]"
              >
                {t('common.whatsapp')} ({settings.phone})
              </a>
            </div>
            <div className="flex items-center gap-2.5 text-[var(--text-muted)]">
              <Clock className="h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
              <span>{t('status.hoursShort')}</span>
            </div>
            <div className="flex items-start gap-2.5 text-[var(--text-cream)]/90">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
              <a
                href={settings.address_url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[var(--accent-gold)]/50 underline-offset-4 hover:text-[var(--accent-gold)]"
              >
                {t('common.getDirections')}
              </a>
            </div>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--accent-gold)]">
              {t('footer.explore')}
            </p>
            <div className="grid grid-cols-2 gap-2 text-[var(--text-muted)]">
              <Link href={`${prefix}/services`} className="hover:text-[var(--text-cream)]">
                {t('nav.services')}
              </Link>
              <Link href={`${prefix}/gallery`} className="hover:text-[var(--text-cream)]">
                {t('nav.gallery')}
              </Link>
              <Link href={`${prefix}/request`} className="hover:text-[var(--text-cream)]">
                {t('nav.request')}
              </Link>
              <Link href={`${prefix}/about`} className="hover:text-[var(--text-cream)]">
                {t('nav.about')}
              </Link>
              <Link href={`${prefix}/contact`} className="hover:text-[var(--text-cream)]">
                {t('nav.contact')}
              </Link>
              <Link href="/admin" className="hover:text-[var(--text-cream)]">
                {t('footer.admin')}
              </Link>
            </div>
          </div>
        </div>

        <div className="gold-rule my-8" />
        <p className="text-center text-xs text-[var(--text-muted)]">
          © {new Date().getFullYear()} {t('footer.rights')}
        </p>
      </div>
    </footer>
  );
}
