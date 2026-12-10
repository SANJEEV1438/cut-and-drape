'use client';

import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FALLBACK_SETTINGS } from '@/lib/fallback-data';
import type { ShopSettings } from '@/types/database';

export function SettingsEditor() {
  const [settings, setSettings] = useState<ShopSettings>(FALLBACK_SETTINGS);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((data) => {
        if (data.settings) setSettings(data.settings);
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <form
      onSubmit={handleSave}
      className="max-w-xl space-y-5 rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-6"
    >
      <div>
        <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
          Business Name
        </label>
        <input
          type="text"
          value={settings.business_name}
          onChange={(e) => setSettings({ ...settings, business_name: e.target.value })}
          className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-2.5 text-sm text-[var(--text-cream)]"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
          Phone / WhatsApp
        </label>
        <input
          type="tel"
          value={settings.phone}
          onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
          className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-2.5 text-sm text-[var(--text-cream)]"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
            Open Time
          </label>
          <input
            type="time"
            value={settings.open_time}
            onChange={(e) => setSettings({ ...settings, open_time: e.target.value })}
            className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-2.5 text-sm text-[var(--text-cream)]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
            Close Time
          </label>
          <input
            type="time"
            value={settings.close_time}
            onChange={(e) => setSettings({ ...settings, close_time: e.target.value })}
            className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-2.5 text-sm text-[var(--text-cream)]"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
          Google Maps Address Link
        </label>
        <input
          type="url"
          value={settings.address_url}
          onChange={(e) => setSettings({ ...settings, address_url: e.target.value })}
          className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-2.5 text-sm text-[var(--text-cream)]"
        />
      </div>

      <button
        type="submit"
        className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-gold)] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#12080B]"
      >
        <Check className="h-4 w-4" />
        {saved ? 'Settings Saved!' : 'Save Settings'}
      </button>
    </form>
  );
}
