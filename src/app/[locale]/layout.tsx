import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { ServiceWorkerRegister } from '@/components/layout/ServiceWorkerRegister';
import { SmoothScroll } from '@/components/layout/SmoothScroll';
import { WhatsAppFab } from '@/components/layout/WhatsAppFab';
import { LocalBusinessJsonLd } from '@/components/public/LocalBusinessJsonLd';
import { routing } from '@/i18n/routing';
import { getShopSettings } from '@/lib/data';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as 'en' | 'ta')) {
    notFound();
  }

  const [messages, settings] = await Promise.all([getMessages(), getShopSettings()]);

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <LocalBusinessJsonLd settings={settings} />
      <SmoothScroll>
        <ServiceWorkerRegister />
        <div
          lang={locale}
          className={`${locale === 'ta' ? 'locale-ta ' : ''}flex min-h-screen flex-col`}
        >
          <Header settings={settings} />
          <main className="flex-1 pb-16 sm:pb-0">{children}</main>
          <Footer settings={settings} />
          <WhatsAppFab phone={settings.phone} />
        </div>
      </SmoothScroll>
    </NextIntlClientProvider>
  );
}
