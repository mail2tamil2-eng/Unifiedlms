import { expect, test } from '@playwright/test';
import { ADMIN_SESSION, CREATOR_SESSION, asDemoRole, expectNoAxeViolations, withSession } from './helpers.ts';

const expectNoViolations = expectNoAxeViolations;

test('home, user menu, demo banner and not-found page have no WCAG 2.2 AA violations', async ({ page }) => {
  // The Course Creator's Home is the authoring dashboard (D-31).
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withSession(page, CREATOR_SESSION);
  await page.goto('/');
  await expect(page).toHaveURL('/authoring');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expectNoViolations(page);

  await page.getByRole('button', { name: /John Doe/ }).click();
  await expect(page.getByRole('menu')).toBeVisible();
  await expectNoViolations(page);
  await page.getByRole('menuitemcheckbox', { name: 'Trainer' }).click();
  await expect(page.getByRole('banner').getByText('Trainer', { exact: true })).toBeVisible();
  await expectNoViolations(page);

  await page.goto('/nope');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await expectNoViolations(page);
});

test('collapsed sidebar has no WCAG 2.2 AA violations', async ({ page }) => {
  await withSession(page, ADMIN_SESSION);
  await page.goto('/');
  await page.getByRole('button', { name: 'Collapse navigation' }).click();
  await expect(page.getByRole('button', { name: 'Expand navigation' })).toBeVisible();
  await expectNoViolations(page);
});

for (const [role, paths] of [
  ['tenant_admin', ['/admin/commerce/pricing', '/admin/commerce/coupons', '/admin/commerce/orders', '/admin/commerce/orders/ORD-260001', '/admin/commerce/gst', '/admin/commerce/settings', '/admin/commerce/on-hold/refunds']],
  ['learner', ['/store/courses', '/store/cart', '/store/orders', '/store/orders/ORD-260001']],
] as const) {
  for (const path of paths) {
    test(`E-Commerce ${path} has no WCAG 2.2 AA violations`, async ({ page }) => {
      await asDemoRole(page, role);
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expectNoViolations(page);
    });
  }
}
