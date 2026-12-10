'use client';

import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

export function LocaleToggle() {
  const t = useTranslations();
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const toggleLocale = () => {
    const nextLocale = locale === 'en' ? 'ta' : 'en';
    try {
      localStorage.setItem('cd_locale', nextLocale);
      document.cookie = `NEXT_LOCALE=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // ignore storage errors
    }
    const stripped = pathname.replace(/^\/ta(\/|$)/, '/');
    const target = nextLocale === 'ta' ? `/ta${stripped === '/' ? '' : stripped}` : stripped || '/';
    router.push(target);
  };

  return (
    <button
      type="button"
      onClick={toggleLocale}
      className="rounded-full border border-[var(--border-gold)] px-3 py-1 text-xs font-medium tracking-wide text-[var(--accent-gold)] transition-colors duration-300 hover:bg-[var(--accent-gold)]/10"
      aria-label="Switch language"
    >
      {t('common.language')}
    </button>
  );
}
