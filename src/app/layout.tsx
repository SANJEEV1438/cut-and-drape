import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Inter, Noto_Sans_Tamil } from 'next/font/google';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const notoTamil = Noto_Sans_Tamil({
  subsets: ['tamil'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-tamil',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://cutanddrape.in'),
  title: {
    default: 'Cut & Drape — Bespoke Tailoring & Hand Embroidery',
    template: '%s | Cut & Drape',
  },
  description:
    'Bespoke tailoring, bridal maggam, aari embroidery, salwar suits, and precision alterations. Open daily 9:00 AM to 5:00 PM.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/icon.svg',
    apple: '/apple-icon.png',
  },
  openGraph: {
    title: 'Cut & Drape — Bespoke Tailoring & Hand Embroidery',
    description:
      'Bespoke tailoring, bridal maggam, aari embroidery, salwar suits, and precision alterations.',
    type: 'website',
    locale: 'en_IN',
    siteName: 'Cut & Drape',
    images: [{ url: '/og-default.webp', width: 1200, height: 630, alt: 'Cut & Drape' }],
  },
};

export const viewport: Viewport = {
  themeColor: '#4A1420',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${inter.variable} ${notoTamil.variable}`}
    >
      <body className="min-h-screen bg-[#12080B] text-[#F5EBD7] antialiased">
        {children}
      </body>
    </html>
  );
}
