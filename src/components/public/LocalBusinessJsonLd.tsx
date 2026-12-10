import type { ShopSettings } from '@/types/database';

export function LocalBusinessJsonLd({ settings }: { settings: ShopSettings }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: settings.business_name,
    telephone: `+91-${settings.phone}`,
    openingHours: 'Mo-Su 09:00-17:00',
    hasMap: settings.address_url,
    url: settings.address_url,
    priceRange: '₹20 – ₹8000+',
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
