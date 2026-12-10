import assert from 'node:assert/strict';
import test from 'node:test';
import { validateAndMapAuthError } from '@/app/admin/login/actions';
import { isAuthorizedCronRequest } from '@/app/api/cron/expire-points/route';
import {
  ADMIN_INACTIVITY_MS,
  isInactivityTimedOut,
  requireAdminWithDeps,
} from '@/lib/supabase/session';

class RedirectSignal extends Error {
  url: string;
  constructor(url: string) {
    super(`REDIRECT:${url}`);
    this.url = url;
  }
}

test('requireAdmin redirects to /admin/login when there is no session', async () => {
  await assert.rejects(
    () =>
      requireAdminWithDeps({
        configured: true,
        getUser: async () => null,
        getAdminRecord: async () => null,
        signOut: async () => {},
        getLastActive: () => undefined,
        setLastActive: () => {},
        clearLastActive: () => {},
        redirectTo: (url) => {
          throw new RedirectSignal(url);
        },
      }),
    (err: unknown) => err instanceof RedirectSignal && err.url === '/admin/login'
  );
});

test('requireAdmin rejects a valid user who is not in admin_users', async () => {
  let signedOut = false;
  await assert.rejects(
    () =>
      requireAdminWithDeps({
        configured: true,
        getUser: async () => ({ id: 'user-1', email: 'customer@example.com' }),
        getAdminRecord: async () => null,
        signOut: async () => {
          signedOut = true;
        },
        getLastActive: () => undefined,
        setLastActive: () => {},
        clearLastActive: () => {},
        redirectTo: (url) => {
          throw new RedirectSignal(url);
        },
      }),
    (err: unknown) =>
      err instanceof RedirectSignal && err.url === '/admin/login?error=not-authorised'
  );
  assert.equal(signedOut, true);
});

test('requireAdmin allows a user in admin_users and refreshes activity', async () => {
  let refreshedAt = 0;
  const now = 1_700_000_000_000;

  const result = await requireAdminWithDeps({
    configured: true,
    getUser: async () => ({ id: 'owner-1', email: 'owner@cutanddrape.in' }),
    getAdminRecord: async () => ({ user_id: 'owner-1', role: 'owner' }),
    signOut: async () => {},
    getLastActive: () => String(now - 60_000),
    setLastActive: (ts) => {
      refreshedAt = ts;
    },
    clearLastActive: () => {},
    redirectTo: (url) => {
      throw new RedirectSignal(url);
    },
    nowMs: now,
  });

  assert.equal(result.user.id, 'owner-1');
  assert.equal(result.role, 'owner');
  assert.equal(refreshedAt, now);
});

test('inactivity timeout signs out after 8 hours and allows before 8 hours', async () => {
  const now = 1_700_000_000_000;
  assert.equal(isInactivityTimedOut(String(now - (ADMIN_INACTIVITY_MS - 1000)), now), false);
  assert.equal(isInactivityTimedOut(String(now - (ADMIN_INACTIVITY_MS + 1000)), now), true);

  let signedOut = false;
  await assert.rejects(
    () =>
      requireAdminWithDeps({
        configured: true,
        getUser: async () => ({ id: 'admin-1', email: 'admin@cutanddrape.in' }),
        getAdminRecord: async () => ({ user_id: 'admin-1', role: 'admin' }),
        signOut: async () => {
          signedOut = true;
        },
        getLastActive: () => String(now - (ADMIN_INACTIVITY_MS + 5000)),
        setLastActive: () => {},
        clearLastActive: () => {},
        redirectTo: (url) => {
          throw new RedirectSignal(url);
        },
        nowMs: now,
      }),
    (err: unknown) => err instanceof RedirectSignal && err.url === '/admin/login?reason=timeout'
  );
  assert.equal(signedOut, true);
});

test('login error message is identical for wrong password and unknown email', async () => {
  const wrongPasswordMsg = await validateAndMapAuthError({
    status: 400,
    message: 'Invalid login credentials',
  });
  const unknownEmailMsg = await validateAndMapAuthError({
    status: 400,
    message: 'User not found',
  });

  assert.equal(wrongPasswordMsg, 'Email or password is incorrect.');
  assert.equal(unknownEmailMsg, 'Email or password is incorrect.');
  assert.equal(wrongPasswordMsg, unknownEmailMsg);
});

test('cron route rejects requests without valid CRON_SECRET', () => {
  assert.equal(isAuthorizedCronRequest(null, 'super-secret-token'), false);
  assert.equal(isAuthorizedCronRequest('Bearer wrong', 'super-secret-token'), false);
  assert.equal(isAuthorizedCronRequest('Bearer super-secret-token', undefined), false);
  assert.equal(
    isAuthorizedCronRequest('Bearer super-secret-token', 'super-secret-token'),
    true
  );
});
