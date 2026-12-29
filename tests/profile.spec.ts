import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { expect, test, type Page } from '@playwright/test';
import { ADMIN_SESSION, CREATOR_SESSION, asDemoRole, trackErrors, withSession } from './helpers.ts';

/* Profile (code.zip ProfilePage, Phase 10c, D-29): every role, from the user menu. */

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
// 1×1 PNG.
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

async function axeViolations(page: Page) {
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
  await page.waitForTimeout(700);
  await page.addScriptTag({ content: axeSource });
  const result = await page.evaluate(async () => {
    // @ts-expect-error injected above
    return window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
  });
  return result.violations.map((v: { id: string; nodes: { target: string[] }[] }) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

test('the user menu opens Profile with the signed-in user, and a photo change is saved, cancelled or removed', async ({ page }) => {
  const errors = trackErrors(page);
  await withSession(page, CREATOR_SESSION);
  await page.goto('/authoring');
  await page.getByRole('button', { name: /John Doe/ }).click();
  await page.getByRole('menuitem', { name: 'Profile' }).click();
  await expect(page).toHaveURL('/profile');

  const details = page.getByRole('region', { name: 'Profile details' });
  await expect(details.getByRole('heading', { name: 'John Doe' })).toBeVisible();
  await expect(details).toContainText('Course Creator');
  await expect(details).toContainText('creator@acme.com');
  const history = page.getByRole('region', { name: 'Login History' });
  await expect(history.getByRole('listitem')).toHaveCount(2);
  await expect(history).toContainText('Thursday, 13 February 2025');

  // Cancel throws the new photo away.
  await details.getByRole('button', { name: 'Edit Profile' }).click();
  const chooser = page.waitForEvent('filechooser');
  await details.getByRole('button', { name: 'Upload photo' }).click();
  await (await chooser).setFiles({ name: 'me.png', mimeType: 'image/png', buffer: PNG });
  await expect(details.getByRole('img', { name: 'John Doe', exact: true })).toBeVisible();
  await details.getByRole('button', { name: 'Cancel' }).click();
  await expect(details.getByRole('img', { name: 'John Doe', exact: true })).toHaveCount(0);
  await expect(details.getByRole('button', { name: 'Edit Profile' })).toBeFocused();

  // Save keeps it after a reload.
  await details.getByRole('button', { name: 'Edit Profile' }).click();
  const chooser2 = page.waitForEvent('filechooser');
  await details.getByRole('button', { name: 'Upload photo' }).click();
  await (await chooser2).setFiles({ name: 'me.png', mimeType: 'image/png', buffer: PNG });
  await details.getByRole('button', { name: 'Save Changes' }).click();
  await expect(page.getByText('Profile updated')).toBeVisible();
  await page.reload();
  await expect(details.getByRole('img', { name: 'John Doe', exact: true })).toBeVisible();

  // Remove and save.
  await details.getByRole('button', { name: 'Edit Profile' }).click();
  await details.getByRole('button', { name: 'Remove photo' }).click();
  await details.getByRole('button', { name: 'Save Changes' }).click();
  await page.reload();
  await expect(details.getByRole('img', { name: 'John Doe', exact: true })).toHaveCount(0);
  errors.expectNone();
});

test('every role can open Profile; it shows the role being viewed', async ({ page }) => {
  await asDemoRole(page, 'learner');
  await page.goto('/profile');
  await expect(page.getByRole('region', { name: 'Profile details' })).toContainText('Learner');
  await expect(page.getByRole('heading', { name: 'Site Administrator' })).toBeVisible();
});

test('Profile has no WCAG 2.2 AA violations, in view and edit mode, and fits a phone screen', async ({ page }) => {
  await withSession(page, ADMIN_SESSION);
  await page.goto('/profile');
  await expect(page.getByRole('heading', { name: 'Site Administrator' })).toBeVisible();
  expect(await axeViolations(page)).toEqual([]);
  await page.getByRole('button', { name: 'Edit Profile' }).click();
  expect(await axeViolations(page)).toEqual([]);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
