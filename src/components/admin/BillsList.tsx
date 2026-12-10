'use client';

import { Plus, Search } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { formatRupees } from '@/lib/constants';
import type { Bill } from '@/types/database';

export function BillsList() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [q, setQ] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [loading, setLoading] = useState(true);

  const loadBills = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (from) params.set('from', from);
      if (to) params.set('to', to);
      const res = await fetch(`/api/admin/bills?${params.toString()}`);
      const data = await res.json();
      setBills(data.bills || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBills();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to]);

  const dailySummary = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const activeToday = bills.filter(
      (b) => b.status === 'active' && b.created_at.slice(0, 10) === today
    );
    return {
      totalBilled: activeToday.reduce((s, b) => s + b.total, 0),
      pointsIssued: activeToday.reduce(
        (s, b) => s + (b.points_earned ?? Math.floor(b.total / 10)),
        0
      ),
    };
  }, [bills]);

  return (
    <div className="space-y-6">
      {/* Daily Summary */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
            Total Billed
          </p>
          <p className="font-display mt-1 text-2xl font-semibold text-[var(--text-cream)]">
            {formatRupees(dailySummary.totalBilled)}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
            Points Issued
          </p>
          <p className="font-display mt-1 text-2xl font-semibold text-[var(--accent-gold)]">
            +{dailySummary.pointsIssued} pts
          </p>
        </div>
      </div>

      {/* Filters + New Bill */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--accent-gold)]" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadBills()}
              placeholder="Search INV-..., name, or phone..."
              className="w-full rounded-full border border-[var(--border-gold)] bg-[var(--bg-surface)] py-2 pl-9 pr-4 text-xs text-[var(--text-cream)]"
            />
          </div>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            aria-label="From date"
            className="rounded-full border border-[var(--border-gold)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-cream)]"
          />
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            aria-label="To date"
            className="rounded-full border border-[var(--border-gold)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-cream)]"
          />
          <button
            type="button"
            onClick={loadBills}
            className="rounded-full border border-[var(--border-gold)] px-4 py-2 text-xs text-[var(--accent-gold)]"
          >
            Search
          </button>
        </div>

        <Link
          href="/admin/bills/new"
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[var(--accent-gold)] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#12080B]"
        >
          <Plus className="h-4 w-4" /> New Bill
        </Link>
      </div>

      {/* Bills List */}
      {loading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading bills...</p>
      ) : bills.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-muted)]">
          No bills found. Create your first bill to get started.
        </div>
      ) : (
        <div className="space-y-3">
          {bills.map((bill) => (
            <div
              key={bill.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-4 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/admin/bills/${bill.id}`}
                    className="font-display text-xl font-semibold text-[var(--accent-gold)] hover:underline"
                  >
                    {bill.bill_number}
                  </Link>
                  {bill.status === 'cancelled' && (
                    <span className="rounded-full bg-rose-950 px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-rose-300">
                      Cancelled
                    </span>
                  )}
                </div>
                <p className="text-xs text-[var(--text-cream)]">
                  {bill.customer?.name} · {bill.customer?.phone}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {new Date(bill.created_at).toLocaleDateString('en-IN')}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="text-left sm:text-right">
                  <p className="text-xs text-[var(--text-cream)]">
                    Total: <strong>{formatRupees(bill.total)}</strong>
                  </p>
                  {bill.status === 'active' && (
                    <p className="text-[11px] text-[var(--accent-gold)]">
                      +{bill.points_earned ?? Math.floor(bill.total / 10)} pts
                    </p>
                  )}
                </div>

                <Link
                  href={`/admin/bills/${bill.id}`}
                  className="rounded-full border border-[var(--border-gold)] px-3.5 py-1.5 text-xs text-[var(--text-cream)]"
                >
                  Open
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
