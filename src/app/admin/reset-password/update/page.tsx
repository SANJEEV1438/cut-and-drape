'use client';

import { CheckCircle2, Lock } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

export default function UpdatePasswordPage() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      if (isSupabaseConfigured()) {
        const supabase = createClient();
        const { error: updErr } = await supabase.auth.updateUser({ password });
        if (updErr) throw updErr;
      }
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#12080B] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-gold)] bg-[var(--bg-maroon)]">
            <Lock className="h-5 w-5 text-[var(--accent-gold)]" />
          </div>
          <h1 className="font-display mt-4 text-3xl font-medium text-[var(--text-cream)]">
            Set New Password
          </h1>
        </div>

        {done ? (
          <div className="mt-6 space-y-4 text-center">
            <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-400" />
            <p className="text-xs text-[var(--text-cream)]">
              Your password has been updated.
            </p>
            <Link
              href="/admin/login"
              className="inline-block rounded-full bg-[var(--accent-gold)] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#12080B]"
            >
              Sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <p className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200">
                {error}
              </p>
            )}
            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
                New Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-3 text-sm text-[var(--text-cream)]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
                Confirm Password
              </label>
              <input
                type="password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-3 text-sm text-[var(--text-cream)]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[var(--accent-gold)] py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#12080B] disabled:opacity-60"
            >
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
