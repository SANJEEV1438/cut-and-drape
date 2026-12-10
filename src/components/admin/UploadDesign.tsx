'use client';

import { Check, Crop, Upload } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import type { Category, Design } from '@/types/database';

interface StagedPhoto {
  id: string;
  fileName: string;
  originalDataUrl: string;
  croppedDataUrl: string;
  keepOriginal: boolean;
  processing: boolean;
}

interface UploadDesignProps {
  categories: Category[];
  editingDesign?: Design | null;
  onSaved: (createdOrUpdated?: Design) => void;
  onCancel: () => void;
}

export function UploadDesign({
  categories,
  editingDesign,
  onSaved,
  onCancel,
}: UploadDesignProps) {
  const [title, setTitle] = useState(editingDesign?.title || '');
  const [categoryId, setCategoryId] = useState(
    editingDesign?.category_id || categories[0]?.id || ''
  );
  const [fabric, setFabric] = useState(editingDesign?.fabric || '');
  const [threadDetails, setThreadDetails] = useState(editingDesign?.thread_details || '');
  const [timeTaken, setTimeTaken] = useState(editingDesign?.time_taken || '');
  const [completionDate, setCompletionDate] = useState(editingDesign?.completion_date || '');
  const [price, setPrice] = useState(
    editingDesign?.price !== null && editingDesign?.price !== undefined
      ? String(editingDesign.price)
      : ''
  );
  const [customerName, setCustomerName] = useState(editingDesign?.customer_name || '');
  const [showInGallery, setShowInGallery] = useState(editingDesign?.show_in_gallery ?? true);
  const [isFeatured, setIsFeatured] = useState(editingDesign?.is_featured ?? false);
  const [photos, setPhotos] = useState<StagedPhoto[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    for (const file of Array.from(files)) {
      const tempId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const localUrl = URL.createObjectURL(file);
      setPhotos((prev) => [
        ...prev,
        {
          id: tempId,
          fileName: file.name,
          originalDataUrl: localUrl,
          croppedDataUrl: localUrl,
          keepOriginal: false,
          processing: true,
        },
      ]);

      const fd = new FormData();
      fd.append('image', file);

      try {
        const res = await fetch('/api/images/process', { method: 'POST', body: fd });
        const result = await res.json();
        setPhotos((prev) =>
          prev.map((p) =>
            p.id === tempId
              ? {
                  ...p,
                  originalDataUrl: result.originalDataUrl || p.originalDataUrl,
                  croppedDataUrl: result.croppedDataUrl || p.croppedDataUrl,
                  processing: false,
                }
              : p
          )
        );
      } catch {
        setPhotos((prev) =>
          prev.map((p) => (p.id === tempId ? { ...p, processing: false, keepOriginal: true } : p))
        );
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      if (editingDesign) {
        const res = await fetch(`/api/admin/designs/${editingDesign.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title,
            category_id: categoryId || null,
            fabric: fabric || null,
            thread_details: threadDetails || null,
            time_taken: timeTaken || null,
            completion_date: completionDate || null,
            price: price ? Number(price) : null,
            customer_name: customerName || null,
            show_in_gallery: showInGallery,
            is_featured: isFeatured,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Update failed');
        onSaved(data.design);
      } else {
        const res = await fetch('/api/admin/designs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title,
            category_id: categoryId || null,
            fabric: fabric || null,
            thread_details: threadDetails || null,
            time_taken: timeTaken || null,
            completion_date: completionDate || null,
            price: price ? Number(price) : null,
            customer_name: customerName || null,
            show_in_gallery: showInGallery,
            is_featured: isFeatured,
            images: photos.map((p) => ({
              dataUrl: p.keepOriginal ? p.originalDataUrl : p.croppedDataUrl,
              bgRemoved: false,
            })),
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Save failed');
        onSaved(data.design);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error saving design');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-5 sm:p-7"
    >
      <h2 className="font-display text-2xl text-[var(--text-cream)]">
        {editingDesign ? 'Edit Design' : 'Upload New Design'}
      </h2>

      {error && (
        <p className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-4 py-2 text-xs text-rose-200">
          {error}
        </p>
      )}

      {!editingDesign && (
        <div>
          <label className="mb-2 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
            Photos (Camera or Gallery)
          </label>
          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--border-gold)] bg-[#12080B] p-6 text-center hover:border-[var(--accent-gold)]">
            <Upload className="h-6 w-6 text-[var(--accent-gold)]" />
            <span className="text-xs text-[var(--text-cream)]">
              Tap to select one or more photos
            </span>
            <span className="text-[11px] text-[var(--text-muted)]">
              4:5 WebP crop &amp; thumbnails generated automatically (original background kept)
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleFilesSelected(e.target.files)}
            />
          </label>

          {photos.length > 0 && (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  className="rounded-xl border border-[var(--border-gold)] bg-[#12080B] p-3"
                >
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <p className="mb-1 text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        Original
                      </p>
                      <div className="relative aspect-[4/5] overflow-hidden rounded-lg">
                        <Image
                          src={photo.originalDataUrl}
                          alt="Original"
                          fill
                          unoptimized
                          className="object-contain"
                        />
                      </div>
                    </div>
                    <div>
                      <p className="mb-1 flex items-center gap-1 text-[10px] uppercase tracking-wider text-[var(--accent-gold)]">
                        <Crop className="h-3 w-3" />
                        4:5 WebP Crop
                      </p>
                      <div className="relative aspect-[4/5] overflow-hidden rounded-lg">
                        <Image
                          src={photo.croppedDataUrl}
                          alt="4:5 Crop"
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 text-xs">
                    <span className="truncate text-[var(--text-muted)]">
                      {photo.processing ? 'Cropping to 4:5 WebP...' : 'Ready'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setPhotos((prev) =>
                          prev.map((p) =>
                            p.id === photo.id ? { ...p, keepOriginal: !p.keepOriginal } : p
                          )
                        )
                      }
                      className={`shrink-0 rounded-full border px-3 py-1 text-[11px] ${
                        photo.keepOriginal
                          ? 'border-[var(--accent-gold)] bg-[var(--bg-maroon)] text-[var(--text-cream)]'
                          : 'border-[var(--border-gold)] text-[var(--accent-gold)]'
                      }`}
                    >
                      {photo.keepOriginal ? 'Keeping Original' : 'Keep Original'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
            Design Name *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-2.5 text-sm text-[var(--text-cream)]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
            Category
          </label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-2.5 text-sm text-[var(--text-cream)]"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name_en}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
            Fabric
          </label>
          <input
            type="text"
            value={fabric}
            onChange={(e) => setFabric(e.target.value)}
            placeholder="e.g. Kanchipuram Silk"
            className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-2.5 text-sm text-[var(--text-cream)]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
            Time Taken
          </label>
          <input
            type="text"
            value={timeTaken}
            onChange={(e) => setTimeTaken(e.target.value)}
            placeholder="e.g. 10 days"
            className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-2.5 text-sm text-[var(--text-cream)]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
            Completion Date
          </label>
          <input
            type="date"
            value={completionDate}
            onChange={(e) => setCompletionDate(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-2.5 text-sm text-[var(--text-cream)]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
            Optional Price (₹)
          </label>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-2.5 text-sm text-[var(--text-cream)]"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
          Thread &amp; Embroidery Details
        </label>
        <textarea
          rows={3}
          value={threadDetails}
          onChange={(e) => setThreadDetails(e.target.value)}
          className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-2.5 text-sm text-[var(--text-cream)]"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
            Optional Customer Name (private)
          </label>
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-2.5 text-sm text-[var(--text-cream)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-4">
          <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--text-cream)]">
            <input
              type="checkbox"
              checked={showInGallery}
              onChange={(e) => setShowInGallery(e.target.checked)}
              className="accent-[var(--accent-gold)]"
            />
            Show in gallery
          </label>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--text-cream)]">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="accent-[var(--accent-gold)]"
            />
            Feature on Home
          </label>
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-gold)] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#12080B] disabled:opacity-60"
        >
          <Check className="h-4 w-4" />
          {saving ? 'Saving...' : editingDesign ? 'Save Changes' : 'Publish Design'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-[var(--border-gold)] px-5 py-3 text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
