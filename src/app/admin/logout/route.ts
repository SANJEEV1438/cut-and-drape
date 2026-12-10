import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { createServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { ADMIN_LAST_ACTIVE_COOKIE } from '@/lib/supabase/session';

export async function POST(request: Request) {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut();
  }
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_LAST_ACTIVE_COOKIE);

  return NextResponse.redirect(new URL('/admin/login', request.url), { status: 303 });
}

export async function GET() {
  return NextResponse.json({ error: 'Method Not Allowed' }, { status: 405 });
}
