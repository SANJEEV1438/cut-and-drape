import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/server';

export const ADMIN_LAST_ACTIVE_COOKIE = 'admin_last_active';
export const ADMIN_INACTIVITY_MS = 8 * 60 * 60 * 1000; // 8 hours

export function isInactivityTimedOut(
  lastActiveRaw: string | undefined | null,
  nowMs: number = Date.now()
): boolean {
  if (!lastActiveRaw) return false;
  const parsed = Number(lastActiveRaw);
  if (!Number.isFinite(parsed) || parsed <= 0) return false;
  return nowMs - parsed > ADMIN_INACTIVITY_MS;
}

export interface AdminUserRecord {
  user_id: string;
  role: 'owner' | 'admin';
}

export interface RequireAdminDeps {
  configured?: boolean;
  getUser: () => Promise<{ id: string; email?: string | null } | null>;
  getAdminRecord: (userId: string) => Promise<AdminUserRecord | null>;
  signOut: () => Promise<void>;
  getLastActive: () => string | undefined;
  setLastActive: (timestampMs: number) => void;
  clearLastActive: () => void;
  redirectTo: (url: string) => never;
  nowMs?: number;
}

export async function requireAdminWithDeps(deps: RequireAdminDeps): Promise<{
  user: { id: string; email?: string | null };
  role: 'owner' | 'admin';
}> {
  if (deps.configured === false) {
    return {
      user: { id: 'preview-admin', email: 'preview@cutanddrape.in' },
      role: 'owner',
    };
  }

  const user = await deps.getUser();
  if (!user) {
    deps.redirectTo('/admin/login');
  }

  const adminRecord = await deps.getAdminRecord(user.id);
  if (!adminRecord) {
    await deps.signOut();
    deps.clearLastActive();
    deps.redirectTo('/admin/login?error=not-authorised');
  }

  const nowMs = deps.nowMs ?? Date.now();
  if (isInactivityTimedOut(deps.getLastActive(), nowMs)) {
    await deps.signOut();
    deps.clearLastActive();
    deps.redirectTo('/admin/login?reason=timeout');
  }

  deps.setLastActive(nowMs);
  return { user, role: adminRecord.role };
}

export async function requireAdmin() {
  if (!isSupabaseConfigured()) {
    return {
      user: { id: 'preview-admin', email: 'preview@cutanddrape.in' },
      role: 'owner' as const,
      previewMode: true,
    };
  }

  const supabase = await createServerSupabaseClient();
  const cookieStore = await cookies();

  const result = await requireAdminWithDeps({
    configured: true,
    getUser: async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      return user;
    },
    getAdminRecord: async (userId) => {
      const { data } = await supabase
        .from('admin_users')
        .select('user_id, role')
        .eq('user_id', userId)
        .maybeSingle();
      return data as AdminUserRecord | null;
    },
    signOut: async () => {
      await supabase.auth.signOut();
    },
    getLastActive: () => cookieStore.get(ADMIN_LAST_ACTIVE_COOKIE)?.value,
    setLastActive: (ts) => {
      try {
        cookieStore.set(ADMIN_LAST_ACTIVE_COOKIE, String(ts), {
          httpOnly: true,
          sameSite: 'lax',
          secure: process.env.NODE_ENV === 'production',
          path: '/admin',
          maxAge: 60 * 60 * 8,
        });
      } catch {
        // Ignore in read-only Server Component render; middleware also refreshes it
      }
    },
    clearLastActive: () => {
      try {
        cookieStore.delete(ADMIN_LAST_ACTIVE_COOKIE);
      } catch {
        // Ignore in read-only Server Component render
      }
    },
    redirectTo: (url) => redirect(url),
  });

  return { ...result, previewMode: false };
}

export async function assertAdminApi(): Promise<
  | { ok: true; userId: string | null; role: 'owner' | 'admin' }
  | { ok: false; status: 401 | 403 }
> {
  if (!isSupabaseConfigured()) {
    return { ok: true, userId: null, role: 'owner' };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, status: 401 };
  }

  const { data: adminRecord } = await supabase
    .from('admin_users')
    .select('user_id, role')
    .eq('user_id', user.id)
    .maybeSingle();

  if (!adminRecord) {
    return { ok: false, status: 403 };
  }

  return {
    ok: true,
    userId: user.id,
    role: (adminRecord as AdminUserRecord).role,
  };
}
