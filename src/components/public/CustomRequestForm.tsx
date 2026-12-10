'use client';

import { Calendar, CheckCircle2, MessageCircle, Upload, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRef, useState } from 'react';
import { buildWhatsAppUrl } from '@/lib/constants';

export function CustomRequestForm({ shopPhone }: { shopPhone: string }) {
  const t = useTranslations();
  const locale = useLocale();
  const dateInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];

  const handlePhotoChange = (file: File | null) => {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhoto(file);
    setPhotoPreview(file ? URL.createObjectURL(file) : null);
  };

  const setQuickDate = (daysFromNow: number) => {
    const d = new Date();
    d.setDate(d.getDate() + daysFromNow);
    setPreferredDate(d.toISOString().split('T')[0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('customer_name', name.trim());
      formData.append('phone', phone.trim());
      formData.append('description', description.trim());
      if (preferredDate) formData.append('preferred_date', preferredDate);
      if (photo) formData.append('photo', photo);

      const res = await fetch('/api/enquiries', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Could not save request');
      }

      setSubmitted(true);
      const refUrl =
        typeof data.referencePhotoUrl === 'string' &&
        data.referencePhotoUrl.startsWith('http')
          ? data.referencePhotoUrl
          : null;

      const msg =
        locale === 'ta'
          ? [
              'வணக்கம் Cut & Drape, தனிப்பயன் வடிவமைப்பு கோரிக்கை அனுப்பியுள்ளேன்:',
              `பெயர்: ${name.trim()}`,
              `தொலைபேசி: ${phone.trim()}`,
              preferredDate ? `விரும்பும் தேதி: ${preferredDate}` : '',
              `விவரங்கள்: ${description.trim()}`,
              refUrl ? `மாதிரிப் படம்: ${refUrl}` : photo ? 'மாதிரிப் படம்: கோரிக்கையுடன் இணைக்கப்பட்டுள்ளது' : '',
            ]
              .filter(Boolean)
              .join('\n')
          : [
              'Hello Cut & Drape, I submitted a custom design request:',
              `Name: ${name.trim()}`,
              `Phone: ${phone.trim()}`,
              preferredDate ? `Preferred Delivery Date: ${preferredDate}` : '',
              `Details: ${description.trim()}`,
              refUrl ? `Reference Image: ${refUrl}` : photo ? 'Reference Image: Uploaded with request' : '',
            ]
              .filter(Boolean)
              .join('\n');

      window.open(buildWhatsAppUrl(shopPhone, msg), '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
        <h2 className="font-display mt-4 text-3xl text-[var(--text-cream)]">
          {t('request.successTitle')}
        </h2>
        <p className="mt-2 text-sm text-[var(--text-muted)]">{t('request.successBody')}</p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setName('');
            setPhone('');
            setDescription('');
            setPreferredDate('');
            handlePhotoChange(null);
          }}
          className="mt-6 rounded-full border border-[var(--border-gold)] px-6 py-2.5 text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]"
        >
          {t('request.sendAnother')}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-6 sm:p-8"
    >
      {error && (
        <p className="rounded-lg border border-rose-500/40 bg-rose-950/50 px-4 py-2.5 text-xs text-rose-200">
          {error}
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-xs uppercase tracking-[0.15em] text-[var(--accent-gold)]">
            {t('request.name')} *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-3 text-sm text-[var(--text-cream)] focus:border-[var(--accent-gold)] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-2 block text-xs uppercase tracking-[0.15em] text-[var(--accent-gold)]">
            {t('request.phone')} *
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="9629600878"
            className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-3 text-sm text-[var(--text-cream)] focus:border-[var(--accent-gold)] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-2 block text-xs uppercase tracking-[0.15em] text-[var(--accent-gold)]">
          {t('request.description')} *
        </label>
        <textarea
          required
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={t('request.descriptionPlaceholder')}
          className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-3 text-sm text-[var(--text-cream)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-gold)] focus:outline-none"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-xs uppercase tracking-[0.15em] text-[var(--accent-gold)]">
            {t('request.preferredDate')}
          </label>
          <div className="relative">
            <input
              ref={dateInputRef}
              type="date"
              min={todayStr}
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              style={{ colorScheme: 'dark' }}
              className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-3 pr-11 text-sm text-[var(--text-cream)] focus:border-[var(--accent-gold)] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => dateInputRef.current?.showPicker?.()}
              aria-label="Open calendar"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--accent-gold)]"
            >
              <Calendar className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {[
              { label: t('request.in7Days'), days: 7 },
              { label: t('request.in14Days'), days: 14 },
              { label: t('request.in30Days'), days: 30 },
            ].map((opt) => (
              <button
                key={opt.days}
                type="button"
                onClick={() => setQuickDate(opt.days)}
                className="rounded-full border border-[var(--border-gold)]/50 px-2.5 py-1 text-[11px] text-[var(--text-muted)] hover:border-[var(--accent-gold)] hover:text-[var(--accent-gold)]"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs uppercase tracking-[0.15em] text-[var(--accent-gold)]">
            {t('request.referencePhoto')}
          </label>
          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[var(--border-gold)] bg-[#12080B] px-4 py-3 text-xs text-[var(--text-muted)] hover:border-[var(--accent-gold)]">
            <Upload className="h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
            <span className="truncate">{photo ? photo.name : t('request.chooseImage')}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handlePhotoChange(e.target.files?.[0] ?? null)}
            />
          </label>

          {photoPreview && (
            <div className="relative mt-3 h-28 w-24 overflow-hidden rounded-xl border border-[var(--border-gold)]">
              <Image
                src={photoPreview}
                alt="Reference preview"
                fill
                unoptimized
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => handlePhotoChange(null)}
                aria-label="Remove reference photo"
                className="absolute right-1 top-1 rounded-full bg-black/75 p-1 text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="flex w-full items-center justify-center gap-2.5 rounded-full bg-[var(--accent-gold)] px-6 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#12080B] transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        <MessageCircle className="h-4 w-4" />
        {submitting ? t('request.submitting') : t('request.submit')}
      </button>
    </form>
  );
}
