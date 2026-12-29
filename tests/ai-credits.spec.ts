import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test, expect, type Page } from '@playwright/test';
import { ADMIN_SESSION, asDemoRole, trackErrors, withSession } from './helpers.ts';

/*
 * The ai-credit-management source has no tests. These cover the Phase 6 exit criteria:
 * the 3 routes, and the source role-switch behaviour (its header switcher is now the
 * shell's demo "view as role" control): Site Admin sees Plan Management and Credit
 * Management; Credit Manager and Org Admin are kept on /ai-credits.
 */

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const nav = (page: Page) => page.getByRole('navigation');

async function viewAs(page: Page, label: string) {
  await page.getByRole('button', { name: /Site Administrator/ }).click();
  await page.getByRole('menuitemcheckbox', { name: label }).click();
}

test.describe('AI Credits — Site Admin', () => {
  test.beforeEach(async ({ page }) => withSession(page, ADMIN_SESSION));

  test('all three routes render and the sidebar matches the source', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/ai-credits');
    await expect(page.getByRole('heading', { name: 'AI Credit Management' })).toBeVisible();
    await expect(nav(page).getByRole('button', { name: 'Plan Management' })).toBeVisible();
    await expect(nav(page).getByRole('button', { name: 'Credit Management' })).toHaveAttribute('aria-current', 'page');
    await expect(page.getByRole('button', { name: 'Assign Tenant' })).toBeVisible();

    await nav(page).getByRole('button', { name: 'Plan Management' }).click();
    await expect(page).toHaveURL(/\/ai-credits\/plans$/);
    await expect(page.getByRole('heading', { name: 'Plan Management' })).toBeVisible();

    await page.goto('/ai-credits/monitoring');
    await expect(page.getByRole('heading', { name: 'Credit Monitoring' })).toBeVisible();
    errors.expectNone();
  });

  test('creating a plan asks for confirmation first', async ({ page }) => {
    await page.goto('/ai-credits/plans');
    await page.getByRole('button', { name: 'Create Plan' }).click();
    await expect(page.getByRole('heading', { name: 'Create New Plan' })).toBeVisible();
    await page.getByLabel('Plan Name').fill('Scale Up');
    await page.getByLabel('Credits').fill('25000');
    await page.getByRole('button', { name: 'Create Plan' }).click();
    const dialog = page.getByRole('dialog', { name: 'Confirm New Plan' });
    await expect(dialog).toContainText('Scale Up');
    await expect(dialog).toContainText('25,000');
    await dialog.getByRole('button', { name: 'Create Plan' }).click();
    await expect(page.getByRole('heading', { name: 'Plan Management' })).toBeVisible();
    await expect(page.getByRole('row').filter({ hasText: 'Scale Up' })).toBeVisible();
  });

  test('topping up a tenant confirms, then updates its balance', async ({ page }) => {
    await page.goto('/ai-credits');
    const row = page.getByRole('row').filter({ hasText: 'Sunrise Institute' });
    await expect(row).toContainText('620');
    await row.getByRole('button', { name: 'Top-up' }).click();
    await expect(page.getByRole('heading', { name: 'Add Credits (Top-up)' })).toBeVisible();
    await page.getByLabel('Credits to Add').fill('1000');
    await page.getByLabel('Reference / Remarks').fill('REF-E2E');
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('dialog', { name: 'Confirm Top-up' }).getByRole('button', { name: 'Add Credits' }).click();
    await expect(page.getByText('Credits added', { exact: true })).toBeVisible();
    await expect(page.getByRole('row').filter({ hasText: 'Sunrise Institute' })).toContainText('1,620');
  });

  test('switching to Credit Manager keeps you on Credit Management, as in the source', async ({ page }) => {
    await page.goto('/ai-credits/plans');
    await viewAs(page, 'Credit Manager');
    await expect(page).toHaveURL(/\/ai-credits$/);
    await expect(nav(page).getByRole('button', { name: 'Plan Management' })).toHaveCount(0);
    // Credit Management is the Credit Manager's Home (D-31).
    await expect(nav(page).getByRole('button', { name: 'Credit Management' })).toHaveCount(0);
    await expect(nav(page).getByRole('button', { name: 'Home', exact: true })).toHaveAttribute('aria-current', 'page');
    await expect(page.getByRole('button', { name: 'Assign Tenant' })).toHaveCount(0);
  });
});

test.describe('AI Credits — other roles', () => {
  test('Credit Manager is sent back to /ai-credits from other credit URLs', async ({ page }) => {
    await asDemoRole(page, 'credit_manager');
    for (const path of ['/ai-credits/plans', '/ai-credits/monitoring']) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/ai-credits$/);
    }
    await expect(page.getByRole('heading', { name: 'AI Credit Management' })).toBeVisible();
    await page.goto('/');
    await expect(page).toHaveURL(/\/ai-credits$/);
  });

  test('Org Admin sees its own organisation and can inactivate the plan with a reason', async ({ page }) => {
    await asDemoRole(page, 'tenant_admin');
    await page.goto('/ai-credits/monitoring');
    await expect(page).toHaveURL(/\/ai-credits$/);
    await expect(nav(page).getByRole('button', { name: 'Credit Usage' })).toHaveAttribute('aria-current', 'page');
    await expect(page.getByRole('heading', { name: 'Sunrise Institute' })).toBeVisible();

    await page.getByRole('tab', { name: 'Transaction History' }).click();
    await expect(page.getByRole('tab', { name: 'Transaction History' })).toHaveAttribute('aria-selected', 'true');

    await page.getByRole('button', { name: 'Inactivate Plan' }).click();
    const dialog = page.getByRole('dialog', { name: 'Inactivate Plan?' });
    await expect(dialog.getByRole('button', { name: 'Inactivate Plan' })).toBeDisabled();
    await dialog.getByLabel('Reason / Remarks').fill('Budget review');
    await dialog.getByRole('button', { name: 'Inactivate Plan' }).click();
    await expect(page.getByText('Plan inactivated', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Inactivate Plan' })).toBeDisabled();
  });

  test('roles outside the module are kept out', async ({ page }) => {
    await asDemoRole(page, 'learner');
    await page.goto('/ai-credits');
    await expect(page).toHaveURL(/\/dashboard$/); // the learner's Home (D-25)
    await expect(nav(page).getByRole('button', { name: /Credit/ })).toHaveCount(0);
  });
});

test.describe('AI Credits — accessibility', () => {
  for (const [name, role, path] of [
    ['credit management', null, '/ai-credits'],
    ['plan management', null, '/ai-credits/plans'],
    ['credit monitoring', null, '/ai-credits/monitoring'],
    ['org admin credits', 'tenant_admin', '/ai-credits'],
  ] as const) {
    test(`${name} has no WCAG 2.2 AA violations`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await (role ? asDemoRole(page, role) : withSession(page, ADMIN_SESSION));
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await page.addScriptTag({ content: axeSource });
      const result = await page.evaluate(async () => {
        // @ts-expect-error injected above
        return window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
      });
      expect(result.violations.map((v: { id: string; nodes: { target: string[] }[] }) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    });
  }
});
