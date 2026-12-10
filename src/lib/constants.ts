export const SHOP_DEFAULTS = {
  businessName: 'Cut & Drape',
  phone: '9629600878',
  whatsappCountryCode: '91',
  openTime: '09:00',
  closeTime: '17:00',
  hoursDisplayEn: '9:00 AM – 5:00 PM, Every day',
  hoursDisplayTa: 'காலை 9:00 – மாலை 5:00, தினமும்',
  addressUrl: 'https://maps.app.goo.gl/sihBih93fbV3PUJy6',
  // Google Maps embed using query for the place / coordinates
  mapEmbedUrl:
    'https://www.google.com/maps?q=Cut+%26+Drape+Tailoring+Embroidery&output=embed',
  timezone: 'Asia/Kolkata',
} as const;

export function buildWhatsAppUrl(phone: string, message?: string): string {
  const digits = phone.replace(/\D/g, '');
  const fullNumber = digits.length === 10 ? `91${digits}` : digits;
  const base = `https://wa.me/${fullNumber}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function isShopOpenNow(
  openTime: string = SHOP_DEFAULTS.openTime,
  closeTime: string = SHOP_DEFAULTS.closeTime,
  now: Date = new Date()
): boolean {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: SHOP_DEFAULTS.timezone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = formatter.formatToParts(now);
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
  const currentMinutes = hour * 60 + minute;

  const [openH, openM] = openTime.split(':').map(Number);
  const [closeH, closeM] = closeTime.split(':').map(Number);
  const openMinutes = openH * 60 + (openM || 0);
  const closeMinutes = closeH * 60 + (closeM || 0);

  return currentMinutes >= openMinutes && currentMinutes < closeMinutes;
}

export function formatRupees(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function formatTime12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr || 0);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}
