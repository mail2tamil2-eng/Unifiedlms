import { expect, test } from '@playwright/test';
import { ADMIN_SESSION, expectNoAxeViolations, signIn, trackErrors, withSession } from './helpers.ts';

/*
 * The sign-in page, Sign out and the signed-out guards. Since D-32 they are off by default (the app opens as the
 * demo Org Admin); this spec runs in the "sign-in" Playwright project, against a dev server with VITE_SIGN_IN=1.
 */

/**
 * Every account from the source AuthContext (MOCK_USERS), unchanged. Site Admin's home is the role
 * dashboard (D-25); a Course Creator's is the Content Authoring dashboard (D-31).
 */
const ACCOUNTS = [
  { role: 'Site Admin', email: 'admin@lms.com', password: 'admin123', name: 'Site Administrator', home: '/dashboard', heading: 'Welcome Site!' },
  { role: 'Course Creator', email: 'creator@acme.com', password: 'creator123', name: 'John Doe', home: '/authoring', heading: 'Hello, John' },
  { role: 'Course Creator', email: 'creator@techco.com', password: 'creator123', name: 'Jane Smith', home: '/authoring', heading: 'Hello, Jane' },
] as const;

for (const a of ACCOUNTS) {
  test(`${a.email} signs in and lands on the role home`, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/');
    await expect(page).toHaveURL('/login');
    await signIn(page, a.role, a.email, a.password);
    await expect(page).toHaveURL(a.home);
    await expect(page.getByRole('heading', { level: 1, name: a.heading })).toBeVisible();
    const header = page.getByRole('banner');
    await expect(header.getByText(a.name, { exact: true })).toBeVisible();
    await expect(header.getByText(a.role, { exact: true })).toBeVisible();
    errors.expectNone();
  });
}

test('wrong password or wrong role is rejected with the source error text', async ({ page }) => {
  await page.goto('/login');
  await signIn(page, 'Site Admin', 'admin@lms.com', 'wrong');
  await expect(page.getByRole('alert')).toHaveText('Invalid email or password');
  await signIn(page, 'Course Creator', 'admin@lms.com', 'admin123');
  await expect(page.getByRole('alert')).toHaveText('Invalid email or password');
  await expect(page).toHaveURL('/login');
});

test('a deep link survives sign-in', async ({ page }) => {
  await page.goto('/e2e-fixture?tab=2');
  await expect(page).toHaveURL('/login');
  await signIn(page, 'Site Admin', 'admin@lms.com', 'admin123');
  await expect(page).toHaveURL('/e2e-fixture?tab=2');
  await expect(page.getByRole('heading', { name: 'Site admin only' })).toBeVisible();
});

test('a saved session survives reload; sign out returns to login and locks the app', async ({ page }) => {
  await withSession(page, ADMIN_SESSION);
  await page.goto('/');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Welcome Site!' })).toBeVisible();
  await page.getByRole('button', { name: /Site Administrator/ }).click();
  await page.getByRole('menuitem', { name: 'Sign out' }).click();
  await expect(page).toHaveURL('/login');
  await page.goto('/');
  await expect(page).toHaveURL('/login');
});

test('an invalid saved session is cleared and shows login', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('lms_user', '{broken'));
  await page.goto('/');
  await expect(page).toHaveURL('/login');
});

test('login page (with an error shown) has no WCAG 2.2 AA violations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/login');
  await page.getByLabel('Email address').fill('x@example.com');
  await page.getByLabel('Password').fill('x');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expectNoAxeViolations(page);
});
