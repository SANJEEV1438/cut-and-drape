import type { Metadata } from 'next';
import { Clock, MapPin, MessageCircle, Phone } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import {
  SHOP_DEFAULTS,
  buildWhatsAppUrl,
  isShopOpenNow,
} from '@/lib/constants';
import { getShopSettings } from '@/lib/data';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return {
    title: t('contact.title'),
    description: t('contact.subtitle'),
  };
}

export default async function ContactPage() {
  const [t, settings] = await Promise.all([getTranslations(), getShopSettings()]);
  const openNow = isShopOpenNow(settings.open_time, settings.close_time);

  return (
    <div className="mx-auto max-w-5xl px-5 py-14 sm:px-6 sm:py-20">
      <div className="max-w-2xl">
        <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent-gold)]">
          {settings.business_name}
        </p>
        <h1 className="font-display mt-2 text-4xl font-medium text-[var(--text-cream)] sm:text-5xl">
          {t('contact.title')}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
          {t('contact.subtitle')}
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:col-span-5">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--accent-gold)]">
              {t('contact.phoneLabel')}
            </p>
            <div className="mt-3 flex flex-col gap-3">
              <a
                href={`tel:${settings.phone}`}
                className="inline-flex items-center gap-2.5 text-lg font-medium text-[var(--text-cream)] hover:text-[var(--accent-gold)]"
              >
                <Phone className="h-4 w-4 text-[var(--accent-gold)]" />
                {settings.phone}
              </a>
              <a
                href={buildWhatsAppUrl(settings.phone, t('common.whatsappPrefill'))}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-2 rounded-full bg-[var(--accent-gold)] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#12080B]"
              >
                <MessageCircle className="h-4 w-4" />
                {t('common.whatsapp')}
              </a>
            </div>
          </div>

          <div className="gold-rule" />

          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--accent-gold)]">
              {t('contact.hoursLabel')}
            </p>
            <div className="mt-2.5 flex items-center gap-2.5 text-sm text-[var(--text-cream)]">
              <Clock className="h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
              <span>{t('status.hoursShort')}</span>
            </div>
            <div className="mt-2 inline-flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <span
                className={`h-2 w-2 rounded-full ${
                  openNow ? 'bg-emerald-400' : 'bg-rose-400/80'
                }`}
              />
              {openNow ? t('status.openNow') : t('status.closedNow')}
            </div>
          </div>

          <div className="gold-rule" />

          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--accent-gold)]">
              {t('contact.addressLabel')}
            </p>
            <p className="mt-2 break-all text-xs text-[var(--text-muted)]">
              {settings.address_url}
            </p>
            <a
              href={settings.address_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 rounded-full border border-[var(--border-gold)] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-cream)] hover:border-[var(--accent-gold)]"
            >
              <MapPin className="h-4 w-4 text-[var(--accent-gold)]" />
              {t('common.getDirections')}
            </a>
          </div>
        </div>

        {/* Google Maps Embed */}
        <div className="relative z-0 overflow-hidden rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] lg:col-span-7">
          <iframe
            title="Cut & Drape Location Map"
            src={SHOP_DEFAULTS.mapEmbedUrl}
            className="h-[360px] w-full border-0 lg:h-full lg:min-h-[420px]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  );
}
