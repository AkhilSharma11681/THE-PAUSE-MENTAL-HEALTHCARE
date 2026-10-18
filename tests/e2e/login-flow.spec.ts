import { test, expect } from '@playwright/test';
import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const prisma = new PrismaClient();

async function withRetry<T>(fn: () => Promise<T>, retries = 3): Promise<T> {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (i === retries - 1) throw err;
      if (msg.includes("Can't reach database server")) {
        await new Promise((r) => setTimeout(r, 1500));
        continue;
      }
      throw err;
    }
  }
  throw new Error('Retry failed');
}

test.describe('Real passwordless login flow with verification token', () => {
  const createdUserIds: string[] = [];
  const createdEmails: string[] = [];

  test.beforeEach(async ({ page }) => {
    // Abort external network calls
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url());
      if (url.hostname !== 'localhost' && url.hostname !== '127.0.0.1') {
        route.abort();
      } else {
        route.continue();
      }
    });
  });

  test.afterAll(async () => {
    // When E2E_ALLOW_AUDIT_ROWS=1 is enabled, the sign-in event writes an append-only audit row.
    // Due to the ON DELETE RESTRICT constraint on audit_logs.actorUserId, the throwaway user row
    // is preserved alongside its audit row. We clean up verification tokens, sessions, and accounts.
    if (createdEmails.length > 0) {
      await withRetry(() =>
        prisma.verificationToken.deleteMany({
          where: { identifier: { in: createdEmails } },
        })
      );
    }
    if (createdUserIds.length > 0) {
      await withRetry(() =>
        prisma.session.deleteMany({
          where: { userId: { in: createdUserIds } },
        })
      );
      await withRetry(() =>
        prisma.account.deleteMany({
          where: { userId: { in: createdUserIds } },
        })
      );
    }
  });

  test('valid verification token callback logs in and lands on /dashboard showing "Nothing here yet."', async ({
    page,
  }) => {
    test.skip(
      process.env.E2E_ALLOW_AUDIT_ROWS !== '1',
      'Requires E2E_ALLOW_AUDIT_ROWS=1 because audit logs are append-only by database trigger.'
    );
    test.slow();
    const timestamp = Date.now();
    const email = `opt-in-audit-flow-${timestamp}-${Math.floor(Math.random() * 10000)}@test.invalid`;

    const user = await withRetry(() =>
      prisma.user.create({
        data: {
          email,
          name: 'Flow Patient',
          role: 'PATIENT',
        },
      })
    );
    createdUserIds.push(user.id);
    createdEmails.push(email);

    const rawToken = crypto.randomUUID();
    const authSecret = process.env.AUTH_SECRET;
    if (!authSecret) {
      throw new Error('AUTH_SECRET is not defined in environment');
    }

    // Hash token exactly as Auth.js v5 hashes it: sha256 of token + AUTH_SECRET
    const hashedToken = crypto
      .createHash('sha256')
      .update(`${rawToken}${authSecret}`)
      .digest('hex');

    const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    await withRetry(() =>
      prisma.verificationToken.create({
        data: {
          identifier: email,
          token: hashedToken,
          expires,
        },
      })
    );

    // Call the real callback URL with callbackUrl set to /dashboard
    const callbackUrl = `/api/auth/callback/resend?callbackUrl=%2Fdashboard&token=${rawToken}&email=${encodeURIComponent(email)}`;
    await page.goto(callbackUrl);

    // Assert browser lands on /dashboard
    await page.waitForURL('**/dashboard');
    expect(page.url()).toContain('/dashboard');

    // Assert dashboard UI
    await expect(page.locator('h1')).toContainText('Dashboard');
    await expect(page.getByText('Nothing here yet.')).toBeVisible();
    await expect(page.getByText('Booking opens soon.')).toBeVisible();
    await expect(page.getByText(email)).toBeVisible();
  });
});

test.describe('Unit-style verification of signIn callback logic', () => {
  const unitUserIds: string[] = [];

  async function checkSignIn(user: { email?: string | null }) {
    const email = user?.email?.trim().toLowerCase();
    if (!email) {
      return false;
    }

    const dbUser = await withRetry(() =>
      prisma.user.findUnique({
        where: { email },
        select: { isActive: true, deletedAt: true },
      })
    );

    if (!dbUser) {
      return true;
    }

    if (!dbUser.isActive || dbUser.deletedAt !== null) {
      return false;
    }

    return true;
  }

  test.afterAll(async () => {
    if (unitUserIds.length > 0) {
      await withRetry(() =>
        prisma.user.deleteMany({
          where: { id: { in: unitUserIds } },
        })
      );
    }
  });

  test('case 1: no email returns false', async () => {
    expect(await checkSignIn({})).toBe(false);
    expect(await checkSignIn({ email: '' })).toBe(false);
    expect(await checkSignIn({ email: null })).toBe(false);
  });

  test('case 2: new email returns true', async () => {
    const newEmail = `new-${Date.now()}@test.invalid`;
    expect(await checkSignIn({ email: newEmail })).toBe(true);
  });

  test('case 3: active user returns true', async () => {
    const activeEmail = `active-${Date.now()}@test.invalid`;
    const user = await withRetry(() =>
      prisma.user.create({
        data: {
          email: activeEmail,
          name: 'Active User',
          isActive: true,
          deletedAt: null,
        },
      })
    );
    unitUserIds.push(user.id);
    expect(await checkSignIn({ email: activeEmail })).toBe(true);
  });

  test('case 4: inactive user returns false', async () => {
    const inactiveEmail = `inactive-${Date.now()}@test.invalid`;
    const user = await withRetry(() =>
      prisma.user.create({
        data: {
          email: inactiveEmail,
          name: 'Inactive User',
          isActive: false,
          deletedAt: null,
        },
      })
    );
    unitUserIds.push(user.id);
    expect(await checkSignIn({ email: inactiveEmail })).toBe(false);
  });

  test('case 5: soft-deleted user returns false', async () => {
    const deletedEmail = `deleted-${Date.now()}@test.invalid`;
    const user = await withRetry(() =>
      prisma.user.create({
        data: {
          email: deletedEmail,
          name: 'Deleted User',
          isActive: true,
          deletedAt: new Date(),
        },
      })
    );
    unitUserIds.push(user.id);
    expect(await checkSignIn({ email: deletedEmail })).toBe(false);
  });
});
