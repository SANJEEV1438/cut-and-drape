'use client';

import { Award, Check, Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import {
  calculateBillTotals,
  calculateLineTotal,
  calculateMaxRedeemablePoints,
  type DraftBillItem,
} from '@/lib/billing/calculations';
import { formatRupees } from '@/lib/constants';
import type { Bill, PriceItem } from '@/types/database';

interface BillBuilderProps {
  priceItems: PriceItem[];
  initialBill?: Bill;
}

export function BillBuilder({ priceItems, initialBill }: BillBuilderProps) {
  const router = useRouter();
  const isEdit = Boolean(initialBill);

  const [phone, setPhone] = useState(initialBill?.customer?.phone || '');
  const [customerName, setCustomerName] = useState(initialBill?.customer?.name || '');
  const [availablePoints, setAvailablePoints] = useState(0);
  const [lookingUp, setLookingUp] = useState(false);

  const [items, setItems] = useState<DraftBillItem[]>(
    initialBill?.items?.map((i) => ({
      price_item_id: i.price_item_id,
      item_name_en: i.item_name_en,
      quantity: i.quantity,
      description: i.description || '',
      unit_price: i.unit_price,
      addons: i.addons || [],
    })) ?? [
      {
        price_item_id: priceItems[0]?.id || null,
        item_name_en: priceItems[0]?.name_en || '',
        quantity: 1,
        description: '',
        unit_price: priceItems[0]?.min_price || 0,
        addons: [],
      },
    ]
  );

  const [pointsToRedeem, setPointsToRedeem] = useState(initialBill?.points_redeemed || 0);
  const [notes, setNotes] = useState(initialBill?.notes || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const lookupCustomer = async (phoneVal: string) => {
    const clean = phoneVal.trim();
    if (clean.length < 8) return;
    setLookingUp(true);
    try {
      const res = await fetch(`/api/admin/customers?phone=${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (data.customer) {
        setCustomerName(data.customer.name);
        setAvailablePoints(data.pointsBalance || 0);
      } else {
        setAvailablePoints(0);
      }
    } finally {
      setLookingUp(false);
    }
  };

  const totals = useMemo(
    () =>
      calculateBillTotals({
        items,
        pointsToRedeem,
        availablePoints: isEdit
          ? availablePoints + (initialBill?.points_redeemed || 0)
          : availablePoints,
      }),
    [items, pointsToRedeem, availablePoints, isEdit, initialBill?.points_redeemed]
  );

  const maxRedeemable = useMemo(
    () =>
      calculateMaxRedeemablePoints(
        totals.subtotal,
        isEdit ? availablePoints + (initialBill?.points_redeemed || 0) : availablePoints
      ),
    [totals.subtotal, availablePoints, isEdit, initialBill?.points_redeemed]
  );

  const updateItem = (idx: number, patch: Partial<DraftBillItem>) => {
    setItems((prev) => prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const addItem = () => {
    const first = priceItems[0];
    setItems((prev) => [
      ...prev,
      {
        price_item_id: first?.id || null,
        item_name_en: first?.name_en || '',
        quantity: 1,
        description: '',
        unit_price: first?.min_price || 0,
        addons: [],
      },
    ]);
  };

  const addAddon = (idx: number) => {
    setItems((prev) =>
      prev.map((item, i) =>
        i === idx ? { ...item, addons: [...item.addons, { name: 'Piping', price: 50 }] } : item
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const url = isEdit ? `/api/admin/bills/${initialBill!.id}` : '/api/admin/bills';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: customerName,
          customer_phone: phone,
          items,
          points_to_redeem: totals.pointsRedeemed,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save bill');

      router.push(`/admin/bills/${data.bill.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save bill');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      {/* Customer Lookup */}
      <section className="rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-5">
        <h2 className="font-display text-xl text-[var(--text-cream)]">Customer Details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
              Phone Number *
            </label>
            <div className="flex gap-2">
              <input
                type="tel"
                required
                disabled={isEdit}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                onBlur={() => lookupCustomer(phone)}
                placeholder="9629600878"
                className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-2.5 text-sm text-[var(--text-cream)] disabled:opacity-60"
              />
              {!isEdit && (
                <button
                  type="button"
                  onClick={() => lookupCustomer(phone)}
                  className="shrink-0 rounded-xl border border-[var(--border-gold)] px-3.5 text-xs text-[var(--accent-gold)]"
                >
                  {lookingUp ? '...' : 'Lookup'}
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
              Customer Name *
            </label>
            <input
              type="text"
              required
              disabled={isEdit}
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-2.5 text-sm text-[var(--text-cream)] disabled:opacity-60"
            />
          </div>
        </div>

        {availablePoints > 0 && (
          <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-[var(--accent-gold)]/50 bg-[#12080B] px-3.5 py-1.5 text-xs text-[var(--accent-gold)]">
            <Award className="h-3.5 w-3.5" />
            Available Loyalty Balance: <strong>{availablePoints} pts</strong>
          </div>
        )}
      </section>

      {/* Bill Items */}
      <section className="space-y-4 rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl text-[var(--text-cream)]">Items (English)</h2>
          <button
            type="button"
            onClick={addItem}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-gold)] px-3.5 py-1.5 text-xs text-[var(--accent-gold)]"
          >
            <Plus className="h-3.5 w-3.5" /> Add Item
          </button>
        </div>

        {items.map((item, idx) => {
          const lineTotal = calculateLineTotal(item.quantity, item.unit_price, item.addons);

          return (
            <div
              key={idx}
              className="space-y-3 rounded-xl border border-[var(--border-gold)]/50 bg-[#12080B] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
                  Item #{idx + 1}
                </span>
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-xs text-rose-400 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-12">
                <div className="sm:col-span-6">
                  <label className="mb-1 block text-[11px] text-[var(--text-muted)]">
                    Price List Service
                  </label>
                  <select
                    value={item.price_item_id || ''}
                    onChange={(e) => {
                      const selected = priceItems.find((p) => p.id === e.target.value);
                      if (selected) {
                        updateItem(idx, {
                          price_item_id: selected.id,
                          item_name_en: selected.name_en,
                          unit_price: selected.min_price,
                        });
                      }
                    }}
                    className="w-full rounded-lg border border-[var(--border-gold)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-cream)]"
                  >
                    {priceItems.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name_en} ({formatRupees(p.min_price)}
                        {p.max_price ? `–${formatRupees(p.max_price)}` : '+'}
                        {p.open_ended ? '+' : ''})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] text-[var(--text-muted)]">Qty</label>
                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) => updateItem(idx, { quantity: Number(e.target.value) || 1 })}
                    className="w-full rounded-lg border border-[var(--border-gold)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-cream)]"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="mb-1 block text-[11px] text-[var(--text-muted)]">
                    Unit Price (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={item.unit_price}
                    onChange={(e) => updateItem(idx, { unit_price: Number(e.target.value) || 0 })}
                    className="w-full rounded-lg border border-[var(--border-gold)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-cream)]"
                  />
                </div>
              </div>

              <div>
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) => updateItem(idx, { description: e.target.value })}
                  placeholder="Optional description (e.g. boat neck, elbow sleeve)"
                  className="w-full rounded-lg border border-[var(--border-gold)]/50 bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-cream)]"
                />
              </div>

              {/* Add-ons */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-[var(--text-muted)]">Add-ons for this item</span>
                  <button
                    type="button"
                    onClick={() => addAddon(idx)}
                    className="text-[11px] text-[var(--accent-gold)] hover:underline"
                  >
                    + Add-on
                  </button>
                </div>

                {item.addons.map((addon, aIdx) => (
                  <div key={aIdx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={addon.name}
                      onChange={(e) => {
                        const nextAddons = [...item.addons];
                        nextAddons[aIdx] = { ...addon, name: e.target.value };
                        updateItem(idx, { addons: nextAddons });
                      }}
                      placeholder="Add-on name"
                      className="min-w-0 flex-1 rounded-lg border border-[var(--border-gold)]/40 bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-cream)]"
                    />
                    <input
                      type="number"
                      min={0}
                      value={addon.price}
                      onChange={(e) => {
                        const nextAddons = [...item.addons];
                        nextAddons[aIdx] = { ...addon, price: Number(e.target.value) || 0 };
                        updateItem(idx, { addons: nextAddons });
                      }}
                      className="w-20 shrink-0 rounded-lg border border-[var(--border-gold)]/40 bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-cream)]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const nextAddons = item.addons.filter((_, i) => i !== aIdx);
                        updateItem(idx, { addons: nextAddons });
                      }}
                      className="shrink-0 p-1 text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="text-right text-xs text-[var(--accent-gold)]">
                Line Total: <strong>{formatRupees(lineTotal)}</strong>
              </div>
            </div>
          );
        })}
      </section>

      {/* Totals & Payment */}
      <section className="rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-5">
        <h2 className="font-display text-xl text-[var(--text-cream)]">Totals &amp; Payment</h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
              Redeem Loyalty Points (100 pts = ₹50, max 20%)
            </label>
            <select
              value={totals.pointsRedeemed}
              onChange={(e) => setPointsToRedeem(Number(e.target.value))}
              className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-2.5 text-sm text-[var(--text-cream)]"
            >
              <option value={0}>0 points (₹0 off)</option>
              {Array.from({ length: Math.floor(maxRedeemable / 100) }, (_, i) => (i + 1) * 100).map(
                (pts) => (
                  <option key={pts} value={pts}>
                    {pts} points ({formatRupees((pts / 100) * 50)} off)
                  </option>
                )
              )}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
              Notes
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Delivery date or fitting notes"
              className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-2.5 text-sm text-[var(--text-cream)]"
            />
          </div>
        </div>

        <div className="gold-rule my-5" />

        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-[var(--text-muted)]">
            <span>Subtotal</span>
            <span>{formatRupees(totals.subtotal)}</span>
          </div>
          {totals.loyaltyDiscount > 0 && (
            <div className="flex justify-between text-[var(--accent-gold)]">
              <span>Loyalty Discount ({totals.pointsRedeemed} pts)</span>
              <span>- {formatRupees(totals.loyaltyDiscount)}</span>
            </div>
          )}
          <div className="flex justify-between text-base font-semibold text-[var(--text-cream)]">
            <span>Total (No GST)</span>
            <span className="text-[var(--accent-gold)]">{formatRupees(totals.total)}</span>
          </div>
          <p className="pt-1 text-xs text-[var(--text-muted)]">
            Points earned on this payment:{' '}
            <strong className="text-[var(--accent-gold)]">+{totals.pointsEarned} pts</strong>
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent-gold)] py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#12080B] disabled:opacity-60"
        >
          <Check className="h-4 w-4" />
          {saving ? 'Saving Bill...' : isEdit ? 'Save Bill Changes' : 'Save & Generate Bill'}
        </button>
      </section>
    </form>
  );
}
