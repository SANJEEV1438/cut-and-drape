'use client';

import { MessageCircle, RefreshCw } from 'lucide-react';
import { SHOP_DEFAULTS, buildWhatsAppUrl } from '@/lib/constants';

export default function LocaleError({ reset }: { reset: () => void }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-5 py-24 text-center">
      <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent-gold)]">
        Cut &amp; Drape
      </p>
      <h1 className="font-display mt-3 text-4xl text-[var(--text-cream)]">
        Something went wrong
      </h1>
      <p className="mt-3 text-sm text-[var(--text-muted)]">
        Please try again or reach us directly on WhatsApp.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-gold)] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#12080B]"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Try Again
        </button>
        <a
          href={buildWhatsAppUrl(SHOP_DEFAULTS.phone)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border-gold)] px-6 py-3 text-xs uppercase tracking-[0.14em] text-[var(--text-cream)]"
        >
          <MessageCircle className="h-3.5 w-3.5 text-[var(--accent-gold)]" /> WhatsApp Us
        </a>
      </div>
    </div>
  );
}
