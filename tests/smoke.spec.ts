import { expect, test } from '@playwright/test';
import { ADMIN_SESSION, trackErrors, withSession } from './helpers.ts';

test('home renders inside the shell without console errors', async ({ page }) => {
  const errors = trackErrors(page);
  await withSession(page, ADMIN_SESSION);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Welcome Site!' })).toBeVisible();
  await expect(page.getByRole('complementary', { name: 'Main navigation' })).toBeVisible();
  errors.expectNone();
});

test('uses Nunito Sans', async ({ page }) => {
  await page.goto('/login');
  const family = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  expect(family).toContain('Nunito Sans');
});

test('unknown routes show the not-found page inside the shell, with a way home', async ({ page }) => {
  await withSession(page, ADMIN_SESSION);
  await page.goto('/does-not-exist');
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  await expect(page.getByRole('complementary', { name: 'Main navigation' })).toBeVisible();
  await page.getByRole('link', { name: 'Go to home' }).click();
  // Home is `/`, which redirects a role with a dashboard (D-25) to it; checking for `/` alone raced the redirect.
  await expect(page).toHaveURL(/\/dashboard$/);
});
