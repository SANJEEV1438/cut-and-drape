'use client';

import {
  Ban,
  Download,
  Image as ImageIcon,
  Pencil,
  Share2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { BillBuilder } from '@/components/admin/BillBuilder';
import { BillChangeLog as BillChangeLogPanel } from '@/components/admin/BillChangeLog';
import { formatRupees } from '@/lib/constants';
import { buildBillShareWhatsAppLink } from '@/lib/whatsapp';
import type { Bill, BillChangeLog, PriceItem, ShopSettings } from '@/types/database';

interface BillDetailAdminProps {
  billId: string;
  priceItems: PriceItem[];
  settings: ShopSettings;
}

export function BillDetailAdmin({ billId, priceItems, settings }: BillDetailAdminProps) {
  const [bill, setBill] = useState<Bill | null>(null);
  const [changeLog, setChangeLog] = useState<BillChangeLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const loadBill = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/bills/${billId}`);
      if (!res.ok) {
        setBill(null);
        return;
      }
      const data = await res.json();
      setBill(data.bill);
      setChangeLog(data.changeLog || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [billId]);

  const handleSharePdfWhatsApp = async () => {
    if (!bill) return;
    const parts = [
      `Cut & Drape Bill ${bill.bill_number}`,
      `Subtotal: ${formatRupees(bill.subtotal)}`,
      bill.loyalty_discount > 0
        ? `Loyalty Discount: -${formatRupees(bill.loyalty_discount)}`
        : '',
      `Total: ${formatRupees(bill.total)}`,
    ].filter(Boolean);
    const message = parts.join(' — ');

    try {
      const res = await fetch(`/api/bills/${bill.id}/pdf`);
      const blob = await res.blob();
      const file = new File([blob], `${bill.bill_number}.pdf`, { type: 'application/pdf' });

      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `Cut & Drape ${bill.bill_number}`,
          text: message,
        });
        return;
      }
    } catch {
      // Fall back to download + WhatsApp URL
    }

    window.open(`/api/bills/${bill.id}/pdf`, '_blank');
    if (bill.customer?.phone) {
      window.open(
        buildBillShareWhatsAppLink({
          customerPhone: bill.customer.phone,
          billNumber: bill.bill_number,
          subtotal: bill.subtotal,
          loyaltyDiscount: bill.loyalty_discount,
          total: bill.total,
        }),
        '_blank',
        'noopener,noreferrer'
      );
    }
  };

  const handleCancelBill = async () => {
    if (!bill) return;
    await fetch(`/api/admin/bills/${bill.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'cancel' }),
    });
    setConfirmCancel(false);
    await loadBill();
  };

  if (loading) return <p className="text-sm text-[var(--text-muted)]">Loading bill...</p>;
  if (!bill) return <p className="text-sm text-rose-300">Bill not found.</p>;

  if (editing) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setEditing(false)}
          className="text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]"
        >
          ← Cancel Edit
        </button>
        <BillBuilder priceItems={priceItems} initialBill={bill} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={handleSharePdfWhatsApp}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-gold)] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#12080B]"
        >
          <Share2 className="h-3.5 w-3.5" /> Share PDF on WhatsApp
        </button>

        <a
          href={`/api/bills/${bill.id}/pdf`}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border-gold)] px-4 py-2.5 text-xs text-[var(--text-cream)]"
        >
          <Download className="h-3.5 w-3.5 text-[var(--accent-gold)]" /> Download PDF
        </a>

        <a
          href={`/api/bills/${bill.id}/image`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border-gold)] px-4 py-2.5 text-xs text-[var(--text-cream)]"
        >
          <ImageIcon className="h-3.5 w-3.5 text-[var(--accent-gold)]" /> Share Image
        </a>

        {bill.status === 'active' && (
          <>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-gold)] px-4 py-2.5 text-xs text-[var(--text-cream)]"
            >
              <Pencil className="h-3.5 w-3.5 text-[var(--accent-gold)]" /> Edit
            </button>

            {confirmCancel ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCancelBill}
                  className="rounded-full bg-rose-600 px-4 py-2.5 text-xs font-medium text-white"
                >
                  Confirm Cancel Bill
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmCancel(false)}
                  className="rounded-full border border-[var(--border-gold)] px-3 py-2.5 text-xs text-[var(--text-muted)]"
                >
                  Keep
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmCancel(true)}
                className="inline-flex items-center gap-2 rounded-full border border-rose-500/40 px-4 py-2.5 text-xs text-rose-300"
              >
                <Ban className="h-3.5 w-3.5" /> Cancel Bill
              </button>
            )}
          </>
        )}
      </div>

      {/* Bill Preview Card — Matching Receipt Layout */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border-gold)] bg-white text-[#24191B] shadow-xl">
        {/* Top Section: Maroon Brand Card (Left) + INVOICE Header (Right) */}
        <div className="grid gap-6 px-5 pb-6 pt-0 sm:grid-cols-12 sm:px-8">
          <div className="rounded-b-2xl bg-[#4A1420] px-5 py-6 text-[#F5EBD7] sm:col-span-5">
            <div className="mx-auto flex h-11 w-14 items-center justify-center rounded-lg border border-[#C9A227] font-display text-lg font-semibold text-[#C9A227]">
              C&amp;D
            </div>
            <h2 className="font-display mt-2.5 text-center text-2xl font-semibold text-[#C9A227]">
              {settings.business_name}
            </h2>
            <p className="text-center text-[10px] uppercase tracking-[0.16em] text-[#F5EBD7]/80">
              Bespoke Tailoring &amp; Hand Embroidery
            </p>

            <div className="mt-5 border-t border-[#C9A227]/30 pt-4 text-xs">
              <p className="text-[11px] text-[#C9A227]">Prepared For</p>
              <p className="mt-0.5 text-base font-bold text-white">
                {bill.customer?.name || 'Valued Patron'}
              </p>
              <p className="mt-1.5 text-[#F5EBD7]/90">Customer : {bill.customer?.phone || '-'}</p>
              <p className="text-[#F5EBD7]/90">Atelier : {settings.phone}</p>
              <a
                href={settings.address_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-0.5 block break-all text-[11px] text-[#C9A227] underline"
              >
                {settings.address_url}
              </a>
            </div>
          </div>

          <div className="flex flex-col justify-between pt-4 sm:col-span-7 sm:pt-8">
            <div>
              <p className="text-3xl font-light tracking-[0.14em] text-[#4A1420] sm:text-4xl">
                INVOICE
              </p>
              <div className="mt-3 space-y-1 text-xs">
                <p>
                  <span className="inline-block w-20 text-[#6E6063]">Bill No</span>
                  <span className="font-bold text-[#24191B]">: {bill.bill_number}</span>
                </p>
                <p>
                  <span className="inline-block w-20 text-[#6E6063]">Date</span>
                  <span className="text-[#24191B]">
                    : {new Date(bill.created_at).toLocaleDateString('en-IN')}
                  </span>
                </p>
              </div>
              {bill.status === 'cancelled' && (
                <span className="mt-2 inline-block rounded-full bg-rose-100 px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest text-rose-700">
                  Cancelled
                </span>
              )}
            </div>

            <div className="mt-5 border-b border-[#D6CFCB] pb-2">
              <p className="text-xs font-semibold text-[#24191B]">Bill Total (No GST)</p>
              <p className="text-2xl font-bold text-[#4A1420]">
                {formatRupees(bill.total)}
              </p>
            </div>
          </div>
        </div>

        {/* Split Maroon + Gold Table */}
        <div className="px-5 pb-6 sm:px-8">
          <div className="grid grid-cols-12 overflow-hidden rounded-sm text-xs font-semibold">
            <div className="col-span-6 bg-[#4A1420] px-3 py-2.5 text-white">
              Garment / Service
            </div>
            <div className="col-span-2 bg-[#4A1420] px-2 py-2.5 text-right text-white">
              Rate
            </div>
            <div className="col-span-2 bg-[#C9A227] px-2 py-2.5 text-center text-[#24191B]">
              Qty
            </div>
            <div className="col-span-2 bg-[#C9A227] px-3 py-2.5 text-right text-[#24191B]">
              Amount
            </div>
          </div>

          <div>
            {(bill.items ?? []).map((item, idx) => (
              <div
                key={item.id}
                className={`grid grid-cols-12 items-start px-3 py-2.5 text-xs ${
                  idx % 2 === 1 ? 'bg-[#F4F1EE]' : 'bg-white'
                }`}
              >
                <div className="col-span-6 pr-2">
                  <p className="font-semibold text-[#24191B]">{item.item_name_en}</p>
                  {item.description && (
                    <p className="text-[11px] text-[#6E6063]">{item.description}</p>
                  )}
                  {item.addons && item.addons.length > 0 && (
                    <p className="text-[11px] text-[#4A1420]">
                      + {item.addons.map((a) => `${a.name} (${formatRupees(a.price)})`).join(', ')}
                    </p>
                  )}
                </div>
                <div className="col-span-2 text-right text-[#24191B]">
                  {formatRupees(item.unit_price)}
                </div>
                <div className="col-span-2 text-center text-[#24191B]">{item.quantity}</div>
                <div className="col-span-2 text-right font-semibold text-[#24191B]">
                  {formatRupees(item.line_total)}
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Info & Totals */}
          <div className="mt-6 grid gap-6 border-t border-[#E0D9D4] pt-5 sm:grid-cols-12">
            <div className="space-y-1.5 text-xs text-[#6E6063] sm:col-span-6">
              <p className="font-bold text-[#4A1420]">Atelier Details</p>
              <p>Phone / WhatsApp : {settings.phone}</p>
              <p>Open Daily : 9:00 AM – 5:00 PM</p>
              <p className="pt-1 text-[#24191B]">
                <strong className="text-[#4A1420]">Care &amp; Collection:</strong>{' '}
                {bill.notes || 'Crafted to your fit. Please verify fittings on collection.'}
              </p>
            </div>

            <div className="space-y-1.5 text-xs sm:col-span-6">
              <div className="flex justify-between border-b border-[#E0D9D4] py-1">
                <span className="font-semibold">Garment Subtotal</span>
                <span>{formatRupees(bill.subtotal)}</span>
              </div>
              {bill.loyalty_discount > 0 && (
                <div className="flex justify-between border-b border-[#E0D9D4] py-1 text-[#4A1420]">
                  <span className="font-semibold">
                    Loyalty Reward ({bill.points_redeemed} pts)
                  </span>
                  <span>- {formatRupees(bill.loyalty_discount)}</span>
                </div>
              )}

              <div className="mt-2 grid grid-cols-2 overflow-hidden rounded-sm text-xs font-bold">
                <div className="bg-[#4A1420] px-3 py-2 text-white">Bill Total</div>
                <div className="bg-[#C9A227] px-3 py-2 text-right text-[#24191B]">
                  {formatRupees(bill.total)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Ribbon */}
        <div className="flex items-center justify-between border-t border-[#E0D9D4] pl-5 sm:pl-8">
          <p className="py-3 text-xs text-[#6E6063]">
            Thank you for draping with Cut &amp; Drape.
          </p>
          <div className="flex h-7">
            <div className="w-2 bg-[#C9A227]" />
            <div className="w-28 bg-[#4A1420] sm:w-44" />
          </div>
        </div>
      </div>

      <BillChangeLogPanel entries={changeLog} />
    </div>
  );
}
