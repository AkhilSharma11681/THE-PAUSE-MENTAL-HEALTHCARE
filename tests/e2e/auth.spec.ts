import { test, expect, Page, Response } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

// Abort external network calls
test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.hostname !== 'localhost' && url.hostname !== '127.0.0.1') {
      route.abort();
    } else {
      route.continue();
    }
  });
});

async function assert404(page: Page, response: Response | null) {
  const h1Text = await page.locator('h1').innerText().catch(() => '');
  const is404 = response?.status() === 404 || h1Text.includes('404');
  expect(is404, 'Page must present a 404 Not Found response or 404 UI').toBe(true);
  await expect(page.getByText('This page could not be found.')).toBeVisible();
}

test.describe('Unauthenticated redirects and optimistic proxy', () => {
  const protectedRoutes = [
    '/dashboard',
    '/dashboard/profile',
    '/dashboard/appointments',
    '/dashboard/clinicians/x',
    '/workspace',
    '/workspace/availability',
    '/workspace/patients',
    '/admin',
    '/admin/clinicians/test-clinician-id',
    '/admin/applications',
    '/admin/applications/x',
  ];

  for (const route of protectedRoutes) {
    test(`unauthenticated visit to ${route} redirects to /login`, async ({ page }) => {
      const response = await page.goto(route);
      expect(response).not.toBeNull();
      const currentUrl = new URL(page.url());
      expect(currentUrl.pathname).toBe('/login');
    });
  }
});

test.describe('Login pages audit (a11y, crisis bar, robots noindex)', () => {
  const authRoutes = ['/login', '/login/check-email', '/login/error'];

  for (const route of authRoutes) {
    test(`${route} loads cleanly, has robots noindex, contains CrisisBar, and passes axe`, async ({
      page,
    }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);

      // Verify robots meta is noindex
      const robotsMeta = page.locator('meta[name="robots"]');
      await expect(robotsMeta).toHaveAttribute('content', /noindex/);

      // Verify CrisisBar is present and visible
      const crisisBar = page.locator('aside[aria-label="Emergency and crisis assistance"]');
      await expect(crisisBar).toBeVisible();

      // Run axe accessibility scan
      const scanResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();

      expect(
        scanResults.violations,
        `Accessibility violations on ${route}: ${JSON.stringify(scanResults.violations, null, 2)}`
      ).toEqual([]);
    });
  }
});

async function withRetry<T>(fn: () => Promise<T>, retries = 6): Promise<T> {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (i === retries - 1) throw err;
      if (
        msg.includes("Can't reach database server") ||
        msg.includes('connection pool') ||
        msg.includes('Timed out') ||
        msg.includes('Engine is not yet disconnected')
      ) {
        await new Promise((r) => setTimeout(r, 2000));
        continue;
      }
      throw err;
    }
  }
  throw new Error('Retry failed');
}

test.describe('Role-based access control and area isolation', () => {
  const prisma = new PrismaClient();
  let patientUser: { id: string; email: string };
  let clinicianUser: { id: string; email: string };
  let adminUser: { id: string; email: string };

  const patientToken = `test-session-patient-${Date.now()}`;
  const clinicianToken = `test-session-clinician-${Date.now()}`;
  const adminToken = `test-session-admin-${Date.now()}`;

  test.beforeAll(async () => {
    const timestamp = Date.now();
    patientUser = await withRetry(() =>
      prisma.user.create({
        data: {
          email: `patient-${timestamp}@test.invalid`,
          name: 'Test Patient',
          role: 'PATIENT',
          isActive: true,
        },
        select: { id: true, email: true },
      })
    );

    clinicianUser = await withRetry(() =>
      prisma.user.create({
        data: {
          email: `clinician-${timestamp}@test.invalid`,
          name: 'Test Clinician',
          role: 'CLINICIAN',
          isActive: true,
        },
        select: { id: true, email: true },
      })
    );

    adminUser = await withRetry(() =>
      prisma.user.create({
        data: {
          email: `admin-${timestamp}@test.invalid`,
          name: 'Test Admin',
          role: 'ADMIN',
          isActive: true,
        },
        select: { id: true, email: true },
      })
    );

    const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    // Create valid sessions directly in database (do NOT go through login flow, so no audit rows)
    await withRetry(() =>
      prisma.session.createMany({
        data: [
          {
            sessionToken: patientToken,
            userId: patientUser.id,
            expires,
          },
          {
            sessionToken: clinicianToken,
            userId: clinicianUser.id,
            expires,
          },
          {
            sessionToken: adminToken,
            userId: adminUser.id,
            expires,
          },
        ],
      })
    );
  });

  test.afterAll(async () => {
    try {
      if (patientUser && clinicianUser && adminUser) {
        // Assert no audit rows were created during test setup
        const auditRowsCount = await withRetry(() =>
          prisma.auditLog.count({
            where: {
              actorUserId: { in: [patientUser.id, clinicianUser.id, adminUser.id] },
            },
          })
        );
        expect(auditRowsCount).toBe(0);

        await withRetry(() =>
          prisma.session.deleteMany({
            where: {
              userId: { in: [patientUser.id, clinicianUser.id, adminUser.id] },
            },
          })
        );
        await withRetry(() =>
          prisma.user.deleteMany({
            where: {
              id: { in: [patientUser.id, clinicianUser.id, adminUser.id] },
            },
          })
        );
      }
    } finally {
      await prisma.$disconnect();
    }
  });

  test('PATIENT reaches /dashboard, gets 404 on /workspace and /admin', async ({
    context,
    page,
  }) => {
    // Auth.js cookie name over HTTP is 'authjs.session-token'
    await context.addCookies([
      {
        name: 'authjs.session-token',
        value: patientToken,
        domain: 'localhost',
        path: '/',
        httpOnly: true,
        sameSite: 'Lax',
      },
    ]);

    // Access own area (with warm-up retry if web server database connection was waking up)
    let dashRes = await page.goto('/dashboard');
    if (page.url().includes('/login')) {
      await page.waitForTimeout(2000);
      dashRes = await page.goto('/dashboard');
    }
    expect(dashRes?.status()).toBe(200);
    await expect(page.locator('h1')).toContainText('Dashboard');
    await expect(page.getByText('Nothing here yet.')).toBeVisible();
    await expect(page.getByText('Booking opens soon.')).toBeVisible();
    await expect(page.getByText(patientUser.email)).toBeVisible();

    // Blocked areas return 404
    const workRes = await page.goto('/workspace');
    await assert404(page, workRes);

    const adminRes = await page.goto('/admin');
    await assert404(page, adminRes);
  });

  test('CLINICIAN reaches /workspace, gets 404 on /dashboard and /admin', async ({
    context,
    page,
  }) => {
    await context.addCookies([
      {
        name: 'authjs.session-token',
        value: clinicianToken,
        domain: 'localhost',
        path: '/',
        httpOnly: true,
        sameSite: 'Lax',
      },
    ]);

    // Access own area (with warm-up retry)
    let workRes = await page.goto('/workspace');
    if (page.url().includes('/login')) {
      await page.waitForTimeout(2000);
      workRes = await page.goto('/workspace');
    }
    expect(workRes?.status()).toBe(200);
    await expect(page.locator('h1')).toContainText('Today');
    await expect(page.getByText('No sessions today.')).toBeVisible();
    await expect(page.getByText(clinicianUser.email)).toBeVisible();

    // Blocked areas return 404
    const dashRes = await page.goto('/dashboard');
    await assert404(page, dashRes);

    const adminRes = await page.goto('/admin');
    await assert404(page, adminRes);
  });

  test('ADMIN reaches /admin, gets 404 on /dashboard and /workspace, and admin page has no occurrence of "note"', async ({
    context,
    page,
  }) => {
    await context.addCookies([
      {
        name: 'authjs.session-token',
        value: adminToken,
        domain: 'localhost',
        path: '/',
        httpOnly: true,
        sameSite: 'Lax',
      },
    ]);

    // Access own area (with warm-up retry)
    let adminRes = await page.goto('/admin');
    if (page.url().includes('/login')) {
      await page.waitForTimeout(2000);
      adminRes = await page.goto('/admin');
    }
    expect(adminRes?.status()).toBe(200);
    await expect(page.locator('h1')).toContainText('Clinicians');
    await expect(page.getByText(adminUser.email)).toBeVisible();

    // Strict clinical boundary: The admin page HTML contains no occurrence of "note"
    const adminHtml = await page.content();
    expect(adminHtml.toLowerCase()).not.toContain('note');

    // Blocked areas return 404
    const dashRes = await page.goto('/dashboard');
    await assert404(page, dashRes);

    const workRes = await page.goto('/workspace');
    await assert404(page, workRes);
  });
});
