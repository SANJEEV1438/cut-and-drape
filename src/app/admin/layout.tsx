import { headers } from 'next/headers';
import { requireAdmin } from '@/lib/supabase/session';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const headerList = await headers();
  const pathname = headerList.get('x-pathname') || '';

  if (pathname !== '/admin/login') {
    await requireAdmin();
  }

  return <>{children}</>;
}
