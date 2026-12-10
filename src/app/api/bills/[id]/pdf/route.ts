import { NextResponse } from 'next/server';
import { getLocalStore } from '@/lib/billing/local-store';
import { generateBillPdf } from '@/lib/billing/pdf';
import { getShopSettings } from '@/lib/data';
import { createServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { assertAdminApi } from '@/lib/supabase/session';
import type { Bill } from '@/types/database';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await assertAdminApi();
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.status === 401 ? 'Unauthorized' : 'Forbidden' },
      { status: auth.status }
    );
  }
  const { id } = await params;
  const settings = await getShopSettings();
  let bill: Bill | null = null;

  if (!isSupabaseConfigured()) {
    const store = getLocalStore();
    const found = store.bills.find((b) => b.id === id);
    if (found) {
      bill = {
        ...found,
        customer: store.customers.find((c) => c.id === found.customer_id),
      };
    }
  } else {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from('bills')
      .select('*, customer:customers(*), items:bill_items(*)')
      .eq('id', id)
      .single();
    bill = data as Bill | null;
  }

  if (!bill) {
    return NextResponse.json({ error: 'Bill not found' }, { status: 404 });
  }

  const pdfBytes = await generateBillPdf(bill, settings);

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${bill.bill_number}.pdf"`,
      'Cache-Control': 'no-store',
    },
  });
}
