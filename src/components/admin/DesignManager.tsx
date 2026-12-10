'use client';

import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Star, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { UploadDesign } from '@/components/admin/UploadDesign';
import type { Category, Design } from '@/types/database';

export function DesignManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [designs, setDesigns] = useState<Design[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'manage' | 'upload'>('manage');
  const [editingDesign, setEditingDesign] = useState<Design | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/designs');
      const data = await res.json();
      setCategories(data.categories || []);
      setDesigns(data.designs || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleVisibility = async (d: Design) => {
    const next = !d.show_in_gallery;
    setDesigns((prev) => prev.map((x) => (x.id === d.id ? { ...x, show_in_gallery: next } : x)));
    await fetch(`/api/admin/designs/${d.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ show_in_gallery: next }),
    });
  };

  const toggleFeatured = async (d: Design) => {
    const next = !d.is_featured;
    setDesigns((prev) => prev.map((x) => (x.id === d.id ? { ...x, is_featured: next } : x)));
    await fetch(`/api/admin/designs/${d.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_featured: next }),
    });
  };

  const moveFeaturedOrder = async (d: Design, delta: number) => {
    const nextOrder = Math.max(0, (d.featured_order || 0) + delta);
    setDesigns((prev) =>
      prev.map((x) => (x.id === d.id ? { ...x, featured_order: nextOrder } : x))
    );
    await fetch(`/api/admin/designs/${d.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ featured_order: nextOrder }),
    });
  };

  const confirmDelete = async (id: string) => {
    setDesigns((prev) => prev.filter((d) => d.id !== id));
    setDeleteConfirmId(null);
    await fetch(`/api/admin/designs/${id}`, { method: 'DELETE' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setEditingDesign(null);
              setTab('manage');
            }}
            className={`rounded-full px-4 py-2 text-xs uppercase tracking-[0.14em] ${
              tab === 'manage'
                ? 'bg-[var(--accent-gold)] font-semibold text-[#12080B]'
                : 'border border-[var(--border-gold)] text-[var(--text-cream)]'
            }`}
          >
            Manage Designs ({designs.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingDesign(null);
              setTab('upload');
            }}
            className={`rounded-full px-4 py-2 text-xs uppercase tracking-[0.14em] ${
              tab === 'upload'
                ? 'bg-[var(--accent-gold)] font-semibold text-[#12080B]'
                : 'border border-[var(--border-gold)] text-[var(--text-cream)]'
            }`}
          >
            + Upload Design
          </button>
        </div>

        {message && <p className="text-xs text-[var(--accent-gold)]">{message}</p>}
      </div>

      {tab === 'upload' && (
        <UploadDesign
          categories={categories}
          editingDesign={editingDesign}
          onSaved={async (created) => {
            if (created && !editingDesign) {
              setDesigns((prev) => [created, ...prev]);
            }
            setMessage(editingDesign ? 'Design updated.' : 'Design uploaded.');
            setEditingDesign(null);
            setTab('manage');
            await loadData();
          }}
          onCancel={() => {
            setEditingDesign(null);
            setTab('manage');
          }}
        />
      )}

      {tab === 'manage' && (
        <div className="space-y-3">
          {loading ? (
            <p className="text-sm text-[var(--text-muted)]">Loading designs...</p>
          ) : designs.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">No designs uploaded yet.</p>
          ) : (
            designs.map((d) => (
              <div
                key={d.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg border border-[var(--border-gold)]/50">
                    <Image
                      src={d.images?.[0]?.storage_path || '/placeholders/design-1.svg'}
                      alt={d.title}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="font-display text-xl text-[var(--text-cream)]">{d.title}</h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      {d.fabric || 'No fabric specified'}
                      {d.is_featured && ` · Featured (#${d.featured_order || 0})`}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleFeatured(d)}
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs ${
                      d.is_featured
                        ? 'border-[var(--accent-gold)] bg-[var(--bg-maroon)] text-[var(--accent-gold)]'
                        : 'border-[var(--border-gold)]/40 text-[var(--text-muted)]'
                    }`}
                  >
                    <Star className="h-3.5 w-3.5" />
                    Featured
                  </button>

                  {d.is_featured && (
                    <>
                      <button
                        type="button"
                        onClick={() => moveFeaturedOrder(d, -1)}
                        aria-label="Move featured up"
                        className="rounded-full border border-[var(--border-gold)]/40 p-1.5 text-[var(--text-muted)] hover:text-[var(--text-cream)]"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveFeaturedOrder(d, 1)}
                        aria-label="Move featured down"
                        className="rounded-full border border-[var(--border-gold)]/40 p-1.5 text-[var(--text-muted)] hover:text-[var(--text-cream)]"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => toggleVisibility(d)}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border-gold)]/40 px-3 py-1.5 text-xs text-[var(--text-cream)]"
                  >
                    {d.show_in_gallery ? (
                      <>
                        <Eye className="h-3.5 w-3.5 text-emerald-400" /> Visible
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5 text-rose-400" /> Hidden
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingDesign(d);
                      setTab('upload');
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border-gold)]/40 px-3 py-1.5 text-xs text-[var(--text-cream)]"
                  >
                    <Pencil className="h-3.5 w-3.5 text-[var(--accent-gold)]" /> Edit
                  </button>

                  {deleteConfirmId === d.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => confirmDelete(d.id)}
                        className="rounded-full bg-rose-600 px-3 py-1.5 text-xs font-medium text-white"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(null)}
                        className="rounded-full border border-[var(--border-gold)]/40 px-2.5 py-1.5 text-xs text-[var(--text-muted)]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(d.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-rose-500/40 px-3 py-1.5 text-xs text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
