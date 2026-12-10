'use client';

import { Award, Clock, RefreshCw, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { Customer, PointsLedgerEntry } from '@/types/database';

interface CustomerWithPoints extends Customer {
  pointsBalance: number;
}

export function CustomerProfile() {
  const [customers, setCustomers] = useState<CustomerWithPoints[]>([]);
  const [selected, setSelected] = useState<CustomerWithPoints | null>(null);
  const [ledger, setLedger] = useState<PointsLedgerEntry[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [expiring, setExpiring] = useState(false);
  const [expiryMsg, setExpiryMsg] = useState('');

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/customers');
      const data = await res.json();
      setCustomers(data.customers || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const selectCustomer = async (c: CustomerWithPoints) => {
    setSelected(c);
    const res = await fetch(`/api/admin/customers?phone=${encodeURIComponent(c.phone)}`);
    const data = await res.json();
    setLedger(data.ledger || []);
  };

  const runExpiryJob = async () => {
    setExpiring(true);
    setExpiryMsg('');
    try {
      const res = await fetch('/api/cron/expire-points', { method: 'POST' });
      const data = await res.json();
      setExpiryMsg(`Expiry check complete: ${data.expiredCount ?? 0} rows expired.`);
      await loadCustomers();
      if (selected) await selectCustomer(selected);
    } finally {
      setExpiring(false);
    }
  };

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return customers;
    return customers.filter(
      (c) => c.name.toLowerCase().includes(term) || c.phone.includes(term)
    );
  }, [customers, q]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--accent-gold)]" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search customer by name or phone..."
            className="w-full rounded-full border border-[var(--border-gold)] bg-[var(--bg-surface)] py-2.5 pl-10 pr-4 text-xs text-[var(--text-cream)]"
          />
        </div>

        <button
          type="button"
          onClick={runExpiryJob}
          disabled={expiring}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--border-gold)] px-4 py-2.5 text-xs text-[var(--accent-gold)]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${expiring ? 'animate-spin' : ''}`} />
          Run 3-Month Expiry Check
        </button>
      </div>

      {expiryMsg && <p className="text-xs text-[var(--accent-gold)]">{expiryMsg}</p>}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-5">
          {loading ? (
            <p className="text-sm text-[var(--text-muted)]">Loading customers...</p>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-6 text-center text-xs text-[var(--text-muted)]">
              No customers yet. Customers are created automatically when you generate a bill.
            </div>
          ) : (
            filtered.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => selectCustomer(c)}
                className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-colors ${
                  selected?.id === c.id
                    ? 'border-[var(--accent-gold)] bg-[var(--bg-maroon)]/60'
                    : 'border-[var(--border-gold)] bg-[var(--bg-surface)] hover:border-[var(--accent-gold)]/70'
                }`}
              >
                <div>
                  <p className="font-medium text-[var(--text-cream)]">{c.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">{c.phone}</p>
                </div>
                <div className="flex items-center gap-1.5 rounded-full border border-[var(--border-gold)] bg-[#12080B] px-3 py-1 text-xs text-[var(--accent-gold)]">
                  <Award className="h-3.5 w-3.5" />
                  <strong>{c.pointsBalance}</strong> pts
                </div>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-7">
          {selected ? (
            <div className="rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-gold)]/40 pb-4">
                <div>
                  <h2 className="font-display text-2xl text-[var(--text-cream)]">
                    {selected.name}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">{selected.phone}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                    Available Balance
                  </p>
                  <p className="font-display text-3xl font-semibold text-[var(--accent-gold)]">
                    {selected.pointsBalance} pts
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                <h3 className="text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
                  Points Ledger History (FIFO · 3-Month Expiry)
                </h3>
                {ledger.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">No ledger entries yet.</p>
                ) : (
                  ledger.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-gold)]/30 bg-[#12080B] p-3 text-xs"
                    >
                      <div>
                        <span className="uppercase tracking-wider text-[var(--accent-gold)]">
                          {entry.type}
                        </span>
                        <p className="mt-0.5 text-[var(--text-cream)]">
                          {entry.note || 'Points activity'}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[10px] text-[var(--text-muted)]">
                          <Clock className="h-3 w-3" />
                          {new Date(entry.created_at).toLocaleDateString('en-IN')}
                          {entry.expires_at &&
                            ` · Expires ${new Date(entry.expires_at).toLocaleDateString('en-IN')}`}
                        </p>
                      </div>
                      <div className="text-right">
                        <p
                          className={`font-semibold ${
                            entry.points >= 0 ? 'text-emerald-400' : 'text-rose-300'
                          }`}
                        >
                          {entry.points >= 0 ? `+${entry.points}` : entry.points} pts
                        </p>
                        {entry.type === 'earn' && (
                          <p className="text-[10px] text-[var(--text-muted)]">
                            {entry.remaining_points} left
                          </p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-8 text-center text-xs text-[var(--text-muted)]">
              Select a customer to view their loyalty balance and ledger history.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
