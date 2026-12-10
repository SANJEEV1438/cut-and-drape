'use client';

import { Lock } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const configured = isSupabaseConfigured();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!configured) {
        router.push('/admin');
        return;
      }
      const supabase = createClient();
      const { error: authErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authErr) throw authErr;
      router.push('/admin');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#12080B] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-7 sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-gold)] bg-[var(--bg-maroon)]">
            <Lock className="h-5 w-5 text-[var(--accent-gold)]" />
          </div>
          <h1 className="font-display mt-4 text-3xl font-medium text-[var(--text-cream)]">
            Cut & Drape Admin
          </h1>
          <p className="mt-1.5 text-xs text-[var(--text-muted)]">
            Sign in to manage designs, billing, loyalty points, and shop settings.
          </p>
        </div>

        {!configured && (
          <div className="mt-5 rounded-xl border border-amber-500/40 bg-amber-950/30 p-3.5 text-xs text-amber-200">
            Supabase environment variables are not configured yet. You can preview the admin panel
            directly, or add keys to <code className="text-[var(--accent-gold)]">.env.local</code>.
          </div>
        )}

        {error && (
          <div className="mt-5 rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
              Email
            </label>
            <input
              type="email"
              required={configured}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@cutanddrape.in"
              className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-3 text-sm text-[var(--text-cream)] focus:border-[var(--accent-gold)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
              Password
            </label>
            <input
              type="password"
              required={configured}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-3 text-sm text-[var(--text-cream)] focus:border-[var(--accent-gold)] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[var(--accent-gold)] py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#12080B] transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {loading ? 'Signing in...' : configured ? 'Sign In' : 'Enter Admin Preview'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/" className="text-xs text-[var(--text-muted)] hover:text-[var(--accent-gold)]">
            ← Back to Public Site
          </Link>
        </div>
      </div>
    </div>
  );
}
