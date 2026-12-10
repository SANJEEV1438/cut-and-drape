'use client';

import { Lock } from 'lucide-react';
import Link from 'next/link';
import { useActionState } from 'react';
import { signIn, type LoginState } from '@/app/admin/login/actions';

interface LoginFormProps {
  nextPath: string;
  queryError?: string;
  queryReason?: string;
  configured: boolean;
}

const initialState: LoginState = {};

export function LoginForm({ nextPath, queryError, queryReason, configured }: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(signIn, initialState);

  const bannerError =
    state.error ||
    (queryError === 'not-authorised' ? 'This account is not authorised.' : '') ||
    (queryReason === 'timeout'
      ? 'Your session timed out after 8 hours of inactivity. Please sign in again.'
      : '');

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#12080B] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-gold)] bg-[var(--bg-maroon)]">
            <Lock className="h-5 w-5 text-[var(--accent-gold)]" />
          </div>
          <h1 className="font-display mt-4 text-3xl font-medium text-[var(--text-cream)]">
            Cut &amp; Drape Admin
          </h1>
          <p className="mt-1.5 text-xs text-[var(--text-muted)]">
            Authorised staff sign in only.
          </p>
        </div>

        {!configured && (
          <div className="mt-5 rounded-xl border border-amber-500/40 bg-amber-950/30 p-3.5 text-xs text-amber-200">
            Supabase environment variables are not configured yet. Preview mode is active.
          </div>
        )}

        {bannerError && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200"
          >
            {bannerError}
          </div>
        )}

        <form action={formAction} className="mt-6 space-y-4">
          <input type="hidden" name="next" value={nextPath} />

          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required={configured}
              placeholder="admin@cutanddrape.in"
              className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-3 text-sm text-[var(--text-cream)] focus:border-[var(--accent-gold)] focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="password"
                className="block text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]"
              >
                Password
              </label>
              <Link
                href="/admin/reset-password"
                className="text-xs text-[var(--text-muted)] hover:text-[var(--accent-gold)]"
              >
                Forgot password?
              </Link>
            </div>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required={configured}
              className="w-full rounded-xl border border-[var(--border-gold)] bg-[#12080B] px-4 py-3 text-sm text-[var(--text-cream)] focus:border-[var(--accent-gold)] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-full bg-[var(--accent-gold)] py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#12080B] transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {isPending ? 'Signing in...' : configured ? 'Sign in' : 'Enter Admin Preview'}
          </button>
        </form>
      </div>
    </div>
  );
}
