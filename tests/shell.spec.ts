import { expect, test } from '@playwright/test';
import { ADMIN_SESSION, CREATOR_SESSION, trackErrors, withSession } from './helpers.ts';

/** Since D-32 the app opens signed in as the demo Org Admin; tests/sign-in.spec.ts covers the sign-in page (VITE_SIGN_IN=1). */
test('with no saved sign-in the app opens as the demo Org Admin, on their dashboard', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/');
  await expect(page).toHaveURL('/dashboard');
  const header = page.getByRole('banner');
  await expect(header.getByText('Org Administrator', { exact: true })).toBeVisible();
  await expect(header.getByText('Org Admin', { exact: true })).toBeVisible();
  // A deep link opens directly, and /login forwards to Home.
  await page.goto('/admin/competency');
  await expect(page).toHaveURL('/admin/competency');
  await page.goto('/login');
  await expect(page).toHaveURL('/dashboard');
  errors.expectNone();
});

test('the user menu has Profile and the demo role control but no Sign out', async ({ page }) => {
  await page.goto('/dashboard');
  await page.getByRole('button', { name: /Org Administrator/ }).click();
  await expect(page.getByRole('menuitem', { name: 'Profile' })).toBeVisible();
  await expect(page.getByRole('menuitemcheckbox', { name: 'Learner' })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: 'Sign out' })).toHaveCount(0);
});

test('a saved sign-in is still used, and a broken one falls back to the demo Org Admin', async ({ page, browser }) => {
  await withSession(page, ADMIN_SESSION);
  await page.goto('/');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Welcome Site!' })).toBeVisible();

  const broken = await browser.newPage();
  await broken.addInitScript(() => localStorage.setItem('lms_user', '{broken'));
  await broken.goto('/');
  await expect(broken).toHaveURL('/dashboard');
  await expect(broken.getByRole('banner').getByText('Org Administrator', { exact: true })).toBeVisible();
  await broken.close();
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

test('demo "view as" switches role, guards follow it, and can be reset', async ({ page }) => {
  await withSession(page, ADMIN_SESSION);
  await page.goto('/e2e-fixture');
  await page.getByRole('button', { name: /Site Administrator/ }).click();
  await page.getByRole('menuitemcheckbox', { name: 'Learner' }).click();
  await expect(page).toHaveURL('/dashboard'); // learners may not open the fixture module; their home is the dashboard
  await expect(page.getByRole('banner').getByText('Learner', { exact: true })).toBeVisible();
  // No demo-role bar (D-34): the header shows the viewed role, and the user menu switches back.
  await expect(page.getByText('Demo preview')).toHaveCount(0);
  await page.getByRole('button', { name: /Site Administrator/ }).click();
  await page.getByRole('menuitemcheckbox', { name: 'Site Admin (your role)' }).click();
  await expect(page.getByRole('banner').getByText('Site Admin', { exact: true })).toBeVisible();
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

test('the collapsed sidebar shows the Axle mark, does not scroll sideways, and labels icons on hover', async ({ page }) => {
  await page.goto('/dashboard');
  await page.getByRole('button', { name: 'Collapse navigation' }).click();
  const sidebar = page.getByRole('complementary', { name: 'Main navigation' });
  await expect(sidebar.getByRole('button', { name: 'Expand navigation' })).toBeVisible();
  // The mark SVG (Vite may inline it as a data URL), not a crop of the full JPG logo.
  await expect(sidebar.getByRole('img', { name: 'Axle KORP' })).toHaveAttribute('src', /axle-mark|^data:image\/svg\+xml/);
  const nav = sidebar.locator('nav');
  // The hover labels used to sit beside the icons inside the scrolling nav and gave it a horizontal scrollbar.
  expect(await nav.evaluate((n) => n.scrollWidth - n.clientWidth)).toBe(0);
  await sidebar.getByRole('button', { name: 'Course Pricing' }).hover();
  await expect(page.getByRole('tooltip')).toHaveText('Course Pricing');
});

test('pages fill the content area with the same 32px side margins on a wide screen', async ({ page }) => {
  // Several modules used to cap and centre their pages (1200–1400px), leaving wide empty sides (D-34).
  await page.setViewportSize({ width: 1920, height: 1000 });
  const pages: [string, string][] = [
    ['/dashboard', 'Welcome Org!'],
    ['/admin/commerce/pricing', 'Course Pricing'],
    ['/admin/commerce/settings', 'E-Commerce Settings'],
    ['/admin/surveys', 'Survey Management'],
    ['/ai-credits', 'Sunrise Institute'],
    ['/profile', 'Profile'],
  ];
  for (const [path, heading] of pages) {
    await page.goto(path);
    const h1 = page.getByRole('heading', { level: 1, name: heading });
    await expect(h1).toBeVisible();
    const main = await page.locator('main').boundingBox();
    const box = await h1.boundingBox();
    expect(Math.round(box!.x - main!.x), path).toBe(32);
  }
});

test('Create Course (a workspace page) also uses the 32px side margins at full width', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1000 });
  await page.addInitScript(() => localStorage.setItem('axle.platform.demo-role', JSON.stringify('course_creator')));
  await page.goto('/authoring/courses/new');
  const h1 = page.getByRole('heading', { level: 1, name: 'Create Course' });
  await expect(h1).toBeVisible();
  const main = (await page.locator('main').boundingBox())!;
  const back = (await page.getByRole('button', { name: /back/i }).first().boundingBox())!;
  expect(Math.round(back.x - main.x)).toBe(32);
  // The form card reaches the Live Preview column, which ends 32px from the right edge.
  const preview = (await page.getByText('Live Preview', { exact: true }).locator('xpath=ancestor::div[contains(@style,"border")][1]').boundingBox())!;
  expect(Math.round(main.x + main.width - (preview.x + preview.width))).toBe(32);
});
