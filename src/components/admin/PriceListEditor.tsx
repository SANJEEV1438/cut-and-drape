'use client';

import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Category, PriceItem } from '@/types/database';

export function PriceListEditor() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<PriceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [savedId, setSavedId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/prices')
      .then((r) => r.json())
      .then((data) => {
        setCategories(data.categories || []);
        setItems(data.items || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const updateLocal = (id: string, patch: Partial<PriceItem>) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  };

  const saveItem = async (item: PriceItem) => {
    await fetch('/api/admin/prices', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    setSavedId(item.id);
    setTimeout(() => setSavedId(null), 2000);
  };

  if (loading) return <p className="text-sm text-[var(--text-muted)]">Loading price list...</p>;

  return (
    <div className="space-y-8">
      {categories.map((cat) => {
        const catItems = items.filter((i) => i.category_id === cat.id);
        if (catItems.length === 0) return null;
        return (
          <section
            key={cat.id}
            className="rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-5"
          >
            <h2 className="font-display text-2xl text-[var(--text-cream)]">
              {cat.name_en}{' '}
              <span className="text-sm text-[var(--accent-gold)]">· {cat.name_ta}</span>
            </h2>
            <div className="mt-4 space-y-4">
              {catItems.map((item) => (
                <div
                  key={item.id}
                  className="space-y-3 rounded-xl border border-[var(--border-gold)]/40 bg-[#12080B] p-4"
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[10px] uppercase tracking-wider text-[var(--accent-gold)]">
                        English Name
                      </label>
                      <input
                        type="text"
                        value={item.name_en}
                        onChange={(e) => updateLocal(item.id, { name_en: e.target.value })}
                        className="w-full rounded-lg border border-[var(--border-gold)]/50 bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-cream)]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] uppercase tracking-wider text-[var(--accent-gold)]">
                        Tamil Name
                      </label>
                      <input
                        type="text"
                        value={item.name_ta}
                        onChange={(e) => updateLocal(item.id, { name_ta: e.target.value })}
                        className="w-full rounded-lg border border-[var(--border-gold)]/50 bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-cream)]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-end gap-3">
                    <div>
                      <label className="mb-1 block text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        Min (₹)
                      </label>
                      <input
                        type="number"
                        value={item.min_price}
                        onChange={(e) =>
                          updateLocal(item.id, { min_price: Number(e.target.value) || 0 })
                        }
                        className="w-24 rounded-lg border border-[var(--border-gold)]/50 bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-cream)]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        Max (₹)
                      </label>
                      <input
                        type="number"
                        value={item.max_price ?? ''}
                        onChange={(e) =>
                          updateLocal(item.id, {
                            max_price: e.target.value ? Number(e.target.value) : null,
                          })
                        }
                        className="w-24 rounded-lg border border-[var(--border-gold)]/50 bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-cream)]"
                      />
                    </div>
                    <label className="flex cursor-pointer items-center gap-2 pb-2 text-xs text-[var(--text-cream)]">
                      <input
                        type="checkbox"
                        checked={item.open_ended}
                        onChange={(e) => updateLocal(item.id, { open_ended: e.target.checked })}
                        className="accent-[var(--accent-gold)]"
                      />
                      Open-ended (+)
                    </label>
                    <button
                      type="button"
                      onClick={() => saveItem(item)}
                      className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-gold)] px-4 py-2 text-xs font-semibold text-[#12080B]"
                    >
                      <Check className="h-3.5 w-3.5" />
                      {savedId === item.id ? 'Saved!' : 'Save'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
