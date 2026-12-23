import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { expect, test, type Page } from '@playwright/test';
import { ADMIN_SESSION, CREATOR_SESSION, asDemoRole, withSession } from './helpers.ts';

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

async function expectNoViolations(page: Page) {
  // Entrance fades (e.g. the authoring dashboard) would be measured mid-fade: wait until finite animations end.
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getTiming().iterations === Infinity));
  await page.evaluate(() => document.fonts.ready);
  await page.addScriptTag({ content: axeSource });
  const result = await page.evaluate(async () => {
    // @ts-expect-error injected above
    return window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
  });
  const violations = result.violations.map((v: { id: string; nodes: { target: string[] }[] }) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
  expect(violations).toEqual([]);
}

test('login page (with an error shown) has no WCAG 2.2 AA violations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/login');
  await page.getByLabel('Email address').fill('x@example.com');
  await page.getByLabel('Password').fill('x');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expectNoViolations(page);
});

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
  await expect(page.getByRole('status').filter({ hasText: 'Demo preview' })).toBeVisible();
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
