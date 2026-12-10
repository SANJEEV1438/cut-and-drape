'use client';

import {
  Award,
  FileText,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Receipt,
  Settings,
  Tag,
  X,
  ExternalLink,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

const ADMIN_NAV = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/designs', label: 'Designs', icon: ImageIcon },
  { href: '/admin/bills', label: 'Billing', icon: Receipt },
  { href: '/admin/customers', label: 'Loyalty', icon: Award },
  { href: '/admin/prices', label: 'Price List', icon: Tag },
  { href: '/admin/enquiries', label: 'Enquiries', icon: Inbox },
  { href: '/admin/content', label: 'Content', icon: FileText },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminShell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleSignOut = async () => {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#12080B] text-[#F5EBD7]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-gold)] bg-[#16090D]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-gold)] lg:hidden"
              aria-label="Toggle admin menu"
            >
              {drawerOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <div>
              <Link href="/admin" className="font-display text-xl font-semibold tracking-wide">
                Cut & Drape
              </Link>
              <span className="ml-2 rounded-full border border-[var(--border-gold)] px-2 py-0.5 text-[10px] uppercase tracking-widest text-[var(--accent-gold)]">
                Admin
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--accent-gold)]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">View Site</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-gold)] px-3 py-1.5 text-xs text-[var(--text-cream)] hover:border-[var(--accent-gold)]"
            >
              <LogOut className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {drawerOpen && (
          <nav className="grid grid-cols-2 gap-2 border-t border-[var(--border-gold)] bg-[#16090D] p-4 lg:hidden">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs font-medium ${
                    active
                      ? 'border-[var(--accent-gold)] bg-[var(--bg-maroon)] text-[var(--text-cream)]'
                      : 'border-[var(--border-gold)]/40 text-[var(--text-muted)]'
                  }`}
                >
                  <Icon className="h-4 w-4 text-[var(--accent-gold)]" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}
      </header>

      <div className="mx-auto flex max-w-6xl gap-6 px-4 py-6 sm:px-6">
        {/* Desktop Sidebar */}
        <aside className="hidden w-56 shrink-0 lg:block">
          <nav className="sticky top-20 space-y-1.5">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] transition-colors ${
                    active
                      ? 'border border-[var(--accent-gold)]/60 bg-[var(--bg-maroon)] text-[var(--text-cream)]'
                      : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-cream)]'
                  }`}
                >
                  <Icon className="h-4 w-4 text-[var(--accent-gold)]" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1">
          <h1 className="font-display text-3xl font-medium text-[var(--text-cream)] sm:text-4xl">
            {title}
          </h1>
          <div className="mt-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
