import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { AdminShell } from '@/components/admin/AdminShell';
import { requireAdmin } from '@/lib/supabase/session';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const headerList = await headers();
  const pathname = headerList.get('x-pathname') || '';

  if (pathname === '/admin/login' || pathname.startsWith('/admin/reset-password')) {
    return <>{children}</>;
  }

  const { user, role } = await requireAdmin();

  return (
    <AdminShell email={user.email || 'admin@cutanddrape.in'} role={role}>
      {children}
    </AdminShell>
  );
}
