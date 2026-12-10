import { redirect } from 'next/navigation';
import { createServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/server';

export async function requireAdmin() {
  if (!isSupabaseConfigured()) {
    return { user: null, previewMode: true };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/admin/login');
  }

  return { user, previewMode: false };
}

export async function assertAdminApi(): Promise<{ ok: true; userId: string | null } | { ok: false }> {
  if (!isSupabaseConfigured()) {
    return { ok: true, userId: null };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false };
  }

  return { ok: true, userId: user.id };
}
