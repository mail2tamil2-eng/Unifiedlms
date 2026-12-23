import { expect, test } from '@playwright/test';
import { ADMIN_SESSION, CREATOR_SESSION, signIn, trackErrors, withSession } from './helpers.ts';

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

test('a role that may not open a module is redirected to its home', async ({ page }) => {
  await withSession(page, CREATOR_SESSION);
  await page.goto('/e2e-fixture');
  await expect(page).toHaveURL('/authoring');
  await expect(page.getByRole('heading', { level: 1, name: 'Hello, John' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Guard fixture' })).toHaveCount(0);
});

test('the sidebar shows allowed modules, navigates and marks the current page', async ({ page }) => {
  await withSession(page, ADMIN_SESSION);
  await page.goto('/');
  const nav = page.getByRole('complementary', { name: 'Main navigation' });
  await nav.getByRole('button', { name: 'Guard fixture' }).click();
  await expect(page).toHaveURL('/e2e-fixture');
  await expect(nav.getByRole('button', { name: 'Guard fixture' })).toHaveAttribute('aria-current', 'page');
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

test('demo "view as" switches role, guards follow it, and can be reset', async ({ page }) => {
  await withSession(page, ADMIN_SESSION);
  await page.goto('/e2e-fixture');
  await page.getByRole('button', { name: /Site Administrator/ }).click();
  await page.getByRole('menuitemcheckbox', { name: 'Learner' }).click();
  await expect(page).toHaveURL('/dashboard'); // learners may not open the fixture module; their home is the dashboard
  await expect(page.getByRole('banner').getByText('Learner', { exact: true })).toBeVisible();
  // Filtered: a lazy page's "Loading…" message is also a status (Phase 12).
  const demoBanner = page.getByRole('status').filter({ hasText: 'Demo preview' });
  await expect(demoBanner).toContainText('viewing as Learner');
  await page.getByRole('button', { name: 'Back to Site Admin' }).click();
  await expect(page.getByRole('banner').getByText('Site Admin', { exact: true })).toBeVisible();
  await expect(demoBanner).toHaveCount(0);
});

test('an invalid saved session is cleared and shows login', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('lms_user', '{broken'));
  await page.goto('/');
  await expect(page).toHaveURL('/login');
});

test('workspace pages collapse the sidebar on entry, drop page padding, and leave the saved preference alone', async ({ page }) => {
  await withSession(page, ADMIN_SESSION);
  await page.goto('/e2e-fixture');
  const toggle = page.getByRole('button', { name: /(Collapse|Expand) navigation/ });
  await expect(toggle).toHaveAccessibleName('Collapse navigation');
  await expect(page.locator('main')).not.toHaveAttribute('data-workspace');

  await page.goto('/e2e-fixture/workspace');
  await expect(page.getByRole('heading', { name: 'Workspace fixture' })).toBeVisible();
  await expect(toggle).toHaveAccessibleName('Expand navigation');
  await expect(page.locator('main')).toHaveAttribute('data-workspace', 'true');
  await expect(page.locator('main')).toHaveCSS('padding-left', '0px');

  await toggle.click(); // expand for this visit only
  await expect(toggle).toHaveAccessibleName('Collapse navigation');
  await page.getByRole('navigation').getByRole('button', { name: 'Guard fixture' }).click();
  await expect(page).toHaveURL(/\/e2e-fixture$/);
  await expect(toggle).toHaveAccessibleName('Collapse navigation');
  await expect(page.locator('main')).toHaveCSS('padding-left', '32px');
});
