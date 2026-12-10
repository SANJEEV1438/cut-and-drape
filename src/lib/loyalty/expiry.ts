import type { SupabaseClient } from '@supabase/supabase-js';
import { expireOldPoints } from '@/lib/loyalty/ledger';

export async function runBatchPointsExpiry(supabase?: SupabaseClient): Promise<number> {
  return expireOldPoints(supabase);
}
