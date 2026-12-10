'use client';

import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { LocaleToggle } from '@/components/layout/LocaleToggle';
import { OpenStatus } from '@/components/public/OpenStatus';
import type { ShopSettings } from '@/types/database';

export function Header({ settings }: { settings: ShopSettings }) {
  const t = useTranslations();
  const locale = useLocale();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const prefix = locale === 'ta' ? '/ta' : '';
  const navItems = [
    { href: `${prefix}/`, label: t('nav.home') },
    { href: `${prefix}/services`, label: t('nav.services') },
    { href: `${prefix}/gallery`, label: t('nav.gallery') },
    { href: `${prefix}/request`, label: t('nav.request') },
    { href: `${prefix}/about`, label: t('nav.about') },
    { href: `${prefix}/contact`, label: t('nav.contact') },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-gold)] bg-[#12080B]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href={`${prefix}/`} className="group flex flex-col">
          <span className="font-display text-2xl font-semibold tracking-[0.06em] text-[var(--text-cream)] sm:text-[1.75rem]">
            {settings.business_name}
          </span>
          <span className="mt-0.5 h-[1px] w-full bg-gradient-to-r from-[var(--accent-gold)] via-[var(--accent-gold)]/60 to-transparent transition-opacity duration-500 group-hover:opacity-100" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 md:flex">
          {navItems.map((item) => {
            const active =
              item.href === `${prefix}/`
                ? pathname === '/' || pathname === '/ta'
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-xs uppercase tracking-[0.16em] transition-colors duration-300 ${
                  active
                    ? 'text-[var(--accent-gold)]'
                    : 'text-[var(--text-cream)]/80 hover:text-[var(--text-cream)]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <div className="hidden sm:block">
            <OpenStatus openTime={settings.open_time} closeTime={settings.close_time} />
          </div>

          <LocaleToggle />

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-gold)] text-[var(--text-cream)] md:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="border-t border-[var(--border-gold)] bg-[#16090D] px-5 py-5 md:hidden">
          <div className="mb-4 flex items-center justify-between text-xs text-[var(--text-muted)]">
            <OpenStatus openTime={settings.open_time} closeTime={settings.close_time} />
            <span>{t('status.hours')}</span>
          </div>
          <nav className="flex flex-col gap-3">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="border-b border-[var(--border-gold)]/30 pb-2.5 text-sm uppercase tracking-[0.14em] text-[var(--text-cream)]/90"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
