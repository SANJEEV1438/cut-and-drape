import { NextResponse } from 'next/server';
import { runBatchPointsExpiry } from '@/lib/loyalty/expiry';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { isSupabaseConfigured } from '@/lib/supabase/server';

async function runExpiry(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get('authorization');

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    const expiredCount = await runBatchPointsExpiry();
    return NextResponse.json({ ok: true, mode: 'local-preview', expiredCount });
  }

  const adminSupabase = createAdminSupabaseClient();
  const expiredCount = await runBatchPointsExpiry(adminSupabase);
  return NextResponse.json({ ok: true, expiredCount });
}

export async function GET(request: Request) {
  return runExpiry(request);
}

export async function POST(request: Request) {
  return runExpiry(request);
}
