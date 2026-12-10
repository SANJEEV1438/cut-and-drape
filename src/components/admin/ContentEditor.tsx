'use client';

import { Check, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { AboutContent, Testimonial } from '@/types/database';

export function ContentEditor() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [about, setAbout] = useState<AboutContent>({
    id: 1,
    story_en: '',
    story_ta: '',
    portrait_path: null,
    workshop_photos: [],
  });
  const [newName, setNewName] = useState('');
  const [newQuote, setNewQuote] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    fetch('/api/admin/content')
      .then((r) => r.json())
      .then((data) => {
        setTestimonials(data.testimonials || []);
        if (data.about) setAbout(data.about);
      });
  }, []);

  const addTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newQuote.trim()) return;
    const res = await fetch('/api/admin/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer_name: newName.trim(),
        quote: newQuote.trim(),
        is_visible: true,
      }),
    });
    const data = await res.json();
    if (data.testimonial) setTestimonials((prev) => [...prev, data.testimonial]);
    setNewName('');
    setNewQuote('');
  };

  const toggleVisible = async (t: Testimonial) => {
    const next = !t.is_visible;
    setTestimonials((prev) =>
      prev.map((x) => (x.id === t.id ? { ...x, is_visible: next } : x))
    );
    await fetch('/api/admin/content', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: t.id,
        customer_name: t.customer_name,
        quote: t.quote,
        is_visible: next,
      }),
    });
  };

  const deleteTestimonial = async (id: string) => {
    setTestimonials((prev) => prev.filter((x) => x.id !== id));
    await fetch(`/api/admin/content?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
  };

  const saveAbout = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/admin/content', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'about', ...about }),
    });
    setSavedMsg('About page updated.');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <h2 className="font-display text-2xl text-[var(--text-cream)]">Customer Testimonials</h2>
        <form
          onSubmit={addTestimonial}
          className="mt-4 space-y-3 rounded-xl border border-[var(--border-gold)]/40 bg-[#12080B] p-4"
        >
          <input
            type="text"
            placeholder="Customer Name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-gold)]/50 bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-cream)]"
          />
          <textarea
            rows={2}
            placeholder="Short customer quote..."
            value={newQuote}
            onChange={(e) => setNewQuote(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-gold)]/50 bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-cream)]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-gold)] px-4 py-2 text-xs font-semibold text-[#12080B]"
          >
            <Plus className="h-3.5 w-3.5" /> Add Testimonial
          </button>
        </form>

        <div className="mt-4 space-y-3">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-gold)]/40 bg-[#12080B] p-4 sm:flex-row sm:items-center"
            >
              <div>
                <p className="text-sm italic text-[var(--text-cream)]">“{t.quote}”</p>
                <p className="mt-1 text-xs text-[var(--accent-gold)]">— {t.customer_name}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleVisible(t)}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border-gold)]/40 px-3 py-1.5 text-xs text-[var(--text-cream)]"
                >
                  {t.is_visible ? (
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
                  onClick={() => deleteTestimonial(t.id)}
                  className="rounded-full border border-rose-500/40 p-1.5 text-rose-300"
                  aria-label="Delete testimonial"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <form
        onSubmit={saveAbout}
        className="space-y-4 rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-5 sm:p-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl text-[var(--text-cream)]">About Page Story</h2>
          {savedMsg && <span className="text-xs text-[var(--accent-gold)]">{savedMsg}</span>}
        </div>

        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
            Story (English)
          </label>
          <textarea
            rows={4}
            value={about.story_en}
            onChange={(e) => setAbout({ ...about, story_en: e.target.value })}
            className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-3 text-sm text-[var(--text-cream)]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
            Story (Tamil)
          </label>
          <textarea
            rows={4}
            value={about.story_ta}
            onChange={(e) => setAbout({ ...about, story_ta: e.target.value })}
            className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-3 text-sm text-[var(--text-cream)]"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-gold)] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#12080B]"
        >
          <Check className="h-4 w-4" /> Save About Page
        </button>
      </form>
    </div>
  );
}
