import { Award, FileText, Image as ImageIcon, Inbox, Plus, Receipt, Settings, Tag } from 'lucide-react';
import Link from 'next/link';

const CARDS = [
  {
    href: '/admin/bills/new',
    title: 'New Bill',
    desc: 'Create an invoice, look up customer by phone, apply loyalty points, and share PDF on WhatsApp.',
    icon: Plus,
    accent: true,
  },
  {
    href: '/admin/designs',
    title: 'Designs & Upload',
    desc: 'Upload photos with 4:5 WebP crop, edit details, hide, or reorder featured pieces.',
    icon: ImageIcon,
  },
  {
    href: '/admin/bills',
    title: 'Bills & Daily Summary',
    desc: 'Search bills, view daily billed & points issued totals, and share PDFs.',
    icon: Receipt,
  },
  {
    href: '/admin/customers',
    title: 'Loyalty Points',
    desc: 'View customer point balances, FIFO expiry dates, and full ledger history.',
    icon: Award,
  },
  {
    href: '/admin/prices',
    title: 'Price List Editor',
    desc: 'Update English & Tamil names, min/max prices, and open-ended flags.',
    icon: Tag,
  },
  {
    href: '/admin/enquiries',
    title: 'Enquiries Inbox',
    desc: 'Review custom design requests and update status (new, contacted, done).',
    icon: Inbox,
  },
  {
    href: '/admin/content',
    title: 'Testimonials & About',
    desc: 'Manage customer quotes, shop story, portrait, and workshop photos.',
    icon: FileText,
  },
  {
    href: '/admin/settings',
    title: 'Shop Settings',
    desc: 'Update opening hours and Google Maps address link.',
    icon: Settings,
  },
];

export default function AdminDashboardPage() {
  return (
    <div>
      <h1 className="font-display text-3xl font-medium text-[var(--text-cream)] sm:text-4xl">
        Atelier Dashboard
      </h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className={`group rounded-2xl border p-5 transition-colors ${
                card.accent
                  ? 'border-[var(--accent-gold)] bg-gradient-to-br from-[#3D101B] to-[#1B0B10]'
                  : 'border-[var(--border-gold)] bg-[var(--bg-surface)] hover:border-[var(--accent-gold)]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-gold)] bg-[#12080B]">
                  <Icon className="h-5 w-5 text-[var(--accent-gold)]" />
                </div>
                <h2 className="font-display text-2xl font-medium text-[var(--text-cream)]">
                  {card.title}
                </h2>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
                {card.desc}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
