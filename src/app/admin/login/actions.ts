'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { ADMIN_LAST_ACTIVE_COOKIE } from '@/lib/supabase/session';

export interface LoginState {
  error?: string;
}

const GENERIC_LOGIN_ERROR = 'Email or password is incorrect.';
const RATE_LIMIT_ERROR = 'Too many attempts. Please wait a few minutes and try again.';

function sanitizeNextPath(rawNext: string | null | undefined): string {
  if (!rawNext || !rawNext.startsWith('/admin') || rawNext.startsWith('//')) {
    return '/admin';
  }
  return rawNext;
}

export async function validateAndMapAuthError(error: {
  status?: number;
  message?: string;
} | null): Promise<string | null> {
  if (!error) return null;
  const msg = (error.message || '').toLowerCase();
  if (error.status === 429 || msg.includes('rate limit') || msg.includes('too many')) {
    return RATE_LIMIT_ERROR;
  }
  return GENERIC_LOGIN_ERROR;
}

export async function signIn(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get('email') || '').trim();
  const password = String(formData.get('password') || '');
  const nextPath = sanitizeNextPath(String(formData.get('next') || ''));

  if (!isSupabaseConfigured()) {
    redirect(nextPath);
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email) || !password) {
    return { error: GENERIC_LOGIN_ERROR };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error || !data.user) {
    const mapped = await validateAndMapAuthError(error);
    return { error: mapped || GENERIC_LOGIN_ERROR };
  }

  const { data: adminRecord } = await supabase
    .from('admin_users')
    .select('user_id, role')
    .eq('user_id', data.user.id)
    .maybeSingle();

  if (!adminRecord) {
    await supabase.auth.signOut();
    redirect('/admin/login?error=not-authorised');
  }

  const headerList = await headers();
  const userAgent = headerList.get('user-agent') || 'unknown';
  await supabase.from('admin_login_log').insert({
    user_id: data.user.id,
    user_agent: userAgent,
  });

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_LAST_ACTIVE_COOKIE, String(Date.now()), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/admin',
    maxAge: 60 * 60 * 8,
  });

  redirect(nextPath);
}

export async function signOut() {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut();
  }
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_LAST_ACTIVE_COOKIE);
  redirect('/admin/login');
}
