'use client';

import { KeyRound } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

export default function ResetPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isSupabaseConfigured()) {
        const supabase = createClient();
        const siteUrl =
          process.env.NEXT_PUBLIC_SITE_URL ||
          (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000');
        await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${siteUrl}/admin/reset-password/update`,
        });
      }
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#12080B] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-gold)] bg-[var(--bg-maroon)]">
            <KeyRound className="h-5 w-5 text-[var(--accent-gold)]" />
          </div>
          <h1 className="font-display mt-4 text-3xl font-medium text-[var(--text-cream)]">
            Reset Password
          </h1>
          <p className="mt-1.5 text-xs text-[var(--text-muted)]">
            Enter your admin email to receive a password reset link.
          </p>
        </div>

        {submitted ? (
          <div className="mt-6 space-y-4 text-center">
            <p className="rounded-xl border border-[var(--border-gold)] bg-[#12080B] p-4 text-xs leading-relaxed text-[var(--text-cream)]">
              If an authorised admin account exists for that email, a password reset link has
              been sent.
            </p>
            <Link
              href="/admin/login"
              className="inline-block text-xs text-[var(--accent-gold)] hover:underline"
            >
              Return to sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="reset-email"
                className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]"
              >
                Email
              </label>
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-3 text-sm text-[var(--text-cream)] focus:border-[var(--accent-gold)] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[var(--accent-gold)] py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#12080B] disabled:opacity-60"
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>

            <div className="text-center">
              <Link
                href="/admin/login"
                className="text-xs text-[var(--text-muted)] hover:text-[var(--accent-gold)]"
              >
                Back to sign in
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
