import { expect, test } from '@playwright/test';

test('home renders the scaffold without console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Axle KORP LMS' })).toBeVisible();
  await expect(page.getByText('No modules migrated yet.')).toBeVisible();
  expect(errors).toEqual([]);
});

test('uses Nunito Sans', async ({ page }) => {
  await page.goto('/');
  const family = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  expect(family).toContain('Nunito Sans');
});

test('unknown routes show the not-found page with a way home', async ({ page }) => {
  await page.goto('/does-not-exist');
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  await page.getByRole('link', { name: 'Go to home' }).click();
  await expect(page).toHaveURL('/');
});
