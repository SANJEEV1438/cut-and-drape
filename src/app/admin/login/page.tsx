import type { Metadata } from 'next';
import { LoginForm } from '@/app/admin/login/LoginForm';
import { isSupabaseConfigured } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Admin sign in',
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string; reason?: string }>;
}) {
  const params = await searchParams;
  return (
    <LoginForm
      nextPath={params.next || '/admin'}
      queryError={params.error}
      queryReason={params.reason}
      configured={isSupabaseConfigured()}
    />
  );
}
