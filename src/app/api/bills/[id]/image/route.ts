import { NextResponse } from 'next/server';
import sharp from 'sharp';
import { getLocalStore } from '@/lib/billing/local-store';
import { getShopSettings } from '@/lib/data';
import { createServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { assertAdminApi } from '@/lib/supabase/session';
import type { Bill } from '@/types/database';

function esc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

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

  const items = bill.items ?? [];
  const rowStart = 425;
  const rowH = 52;
  const totalsY = Math.max(rowStart + items.length * rowH + 40, 620);
  const height = totalsY + 260;

  const itemsSvg = items
    .map((item, idx) => {
      const y = rowStart + idx * rowH;
      const zebraRect =
        idx % 2 === 1
          ? `<rect x="56" y="${y - 30}" width="788" height="${rowH}" fill="#F4F1EE"/>`
          : '';
      return `
        ${zebraRect}
        <text x="76" y="${y}" font-family="sans-serif" font-size="17" font-weight="600" fill="#24191B">${esc(item.item_name_en.slice(0, 34))}</text>
        <text x="495" y="${y}" font-family="sans-serif" font-size="16" fill="#24191B">Rs. ${Math.round(item.unit_price)}</text>
        <text x="645" y="${y}" font-family="sans-serif" font-size="16" fill="#24191B">${item.quantity}</text>
        <text x="822" y="${y}" text-anchor="end" font-family="sans-serif" font-size="17" font-weight="600" fill="#24191B">Rs. ${Math.round(item.line_total)}</text>
      `;
    })
    .join('');

  const dateStr = new Date(bill.created_at).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const svg = `
    <svg width="900" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="900" height="${height}" fill="#FFFFFF"/>

      <!-- Top-Left Maroon Card -->
      <rect x="56" y="0" width="295" height="330" rx="0" fill="#4A1420"/>
      <rect x="168" y="34" width="70" height="50" rx="8" fill="#4A1420" stroke="#C9A227" stroke-width="2"/>
      <text x="203" y="67" text-anchor="middle" font-family="Georgia, serif" font-size="22" font-weight="bold" fill="#C9A227">C&amp;D</text>
      <text x="203" y="116" text-anchor="middle" font-family="Georgia, serif" font-size="30" font-weight="bold" fill="#C9A227">${esc(settings.business_name)}</text>
      <text x="203" y="138" text-anchor="middle" font-family="sans-serif" font-size="9.5" letter-spacing="1.2" fill="#F5EBD7">BESPOKE TAILORING &amp; HAND EMBROIDERY</text>

      <text x="84" y="185" font-family="sans-serif" font-size="13" fill="#C9A227">Prepared For</text>
      <text x="84" y="212" font-family="sans-serif" font-size="21" font-weight="bold" fill="#FFFFFF">${esc((bill.customer?.name || 'Valued Patron').slice(0, 20))}</text>
      <text x="84" y="242" font-family="sans-serif" font-size="13" fill="#F5EBD7">Customer : ${esc(bill.customer?.phone || '-')}</text>
      <text x="84" y="264" font-family="sans-serif" font-size="13" fill="#F5EBD7">Atelier  : ${esc(settings.phone)}</text>
      <text x="84" y="286" font-family="sans-serif" font-size="11" fill="#F5EBD7">Map      : maps.app.goo.gl/sihBih93fbV3PUJy6</text>

      <!-- Top-Right INVOICE Header -->
      <text x="415" y="108" font-family="sans-serif" font-size="48" fill="#4A1420" letter-spacing="2">INVOICE</text>
      <text x="415" y="148" font-family="sans-serif" font-size="14" fill="#6E6063">Bill No</text>
      <text x="515" y="148" font-family="sans-serif" font-size="14" font-weight="bold" fill="#24191B">: ${esc(bill.bill_number)}</text>
      <text x="415" y="172" font-family="sans-serif" font-size="14" fill="#6E6063">Date</text>
      <text x="515" y="172" font-family="sans-serif" font-size="14" fill="#24191B">: ${esc(dateStr)}</text>
      ${bill.status === 'cancelled' ? `<text x="415" y="200" font-family="sans-serif" font-size="15" font-weight="bold" fill="#C62828">STATUS: CANCELLED</text>` : ''}

      <text x="415" y="248" font-family="sans-serif" font-size="14" font-weight="bold" fill="#24191B">Bill Total (No GST)</text>
      <text x="415" y="282" font-family="sans-serif" font-size="30" font-weight="bold" fill="#4A1420">Rs. ${Math.round(bill.total)}</text>
      <line x1="415" y1="296" x2="670" y2="296" stroke="#D6CFCB" stroke-width="1.5"/>

      <!-- Split Maroon + Gold Table Header -->
      <rect x="56" y="355" width="525" height="40" fill="#4A1420"/>
      <rect x="581" y="355" width="263" height="40" fill="#C9A227"/>
      <text x="76" y="381" font-family="sans-serif" font-size="15" font-weight="bold" fill="#FFFFFF">Garment / Service</text>
      <text x="495" y="381" font-family="sans-serif" font-size="15" font-weight="bold" fill="#FFFFFF">Rate</text>
      <text x="640" y="381" font-family="sans-serif" font-size="15" font-weight="bold" fill="#24191B">Qty</text>
      <text x="822" y="381" text-anchor="end" font-family="sans-serif" font-size="15" font-weight="bold" fill="#24191B">Amount</text>

      ${itemsSvg}

      <!-- Bottom Left Info -->
      <text x="56" y="${totalsY}" font-family="sans-serif" font-size="15" font-weight="bold" fill="#4A1420">Atelier Details</text>
      <text x="56" y="${totalsY + 26}" font-family="sans-serif" font-size="13" fill="#24191B">Phone / WhatsApp : ${esc(settings.phone)}</text>
      <text x="56" y="${totalsY + 48}" font-family="sans-serif" font-size="13" fill="#24191B">Open Daily       : 9:00 AM - 5:00 PM</text>
      <text x="56" y="${totalsY + 70}" font-family="sans-serif" font-size="12" fill="#6E6063">${esc(settings.address_url)}</text>

      <!-- Bottom Right Totals -->
      <text x="520" y="${totalsY}" font-family="sans-serif" font-size="15" font-weight="bold" fill="#24191B">Garment Subtotal</text>
      <text x="832" y="${totalsY}" text-anchor="end" font-family="sans-serif" font-size="15" fill="#24191B">Rs. ${bill.subtotal}</text>
      <line x1="520" y1="${totalsY + 10}" x2="844" y2="${totalsY + 10}" stroke="#E0D9D4" stroke-width="1"/>

      ${
        bill.loyalty_discount > 0
          ? `<text x="520" y="${totalsY + 34}" font-family="sans-serif" font-size="15" font-weight="bold" fill="#24191B">Loyalty Reward (${bill.points_redeemed} pts)</text>
             <text x="832" y="${totalsY + 34}" text-anchor="end" font-family="sans-serif" font-size="15" fill="#4A1420">- Rs. ${bill.loyalty_discount}</text>
             <line x1="520" y1="${totalsY + 44}" x2="844" y2="${totalsY + 44}" stroke="#E0D9D4" stroke-width="1"/>`
          : ''
      }

      <!-- Split Maroon + Gold Bill Total Bar -->
      <rect x="520" y="${totalsY + 62}" width="165" height="36" fill="#4A1420"/>
      <rect x="685" y="${totalsY + 62}" width="159" height="36" fill="#C9A227"/>
      <text x="536" y="${totalsY + 85}" font-family="sans-serif" font-size="15" font-weight="bold" fill="#FFFFFF">Bill Total</text>
      <text x="832" y="${totalsY + 85}" text-anchor="end" font-family="sans-serif" font-size="16" font-weight="bold" fill="#24191B">Rs. ${bill.total}</text>

      <!-- Footer -->
      <text x="56" y="${height - 38}" font-family="sans-serif" font-size="15" fill="#6E6063">Thank you for draping with Cut &amp; Drape.</text>
      <rect x="540" y="${height - 34}" width="360" height="34" fill="#4A1420"/>
      <rect x="530" y="${height - 34}" width="10" height="34" fill="#C9A227"/>
    </svg>
  `;

  const png = await sharp(Buffer.from(svg)).png().toBuffer();

  return new NextResponse(new Uint8Array(png), {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Content-Disposition': `inline; filename="${bill.bill_number}.png"`,
      'Cache-Control': 'no-store',
    },
  });
}
