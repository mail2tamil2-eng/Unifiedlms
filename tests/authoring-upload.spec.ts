import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { expect, test, type Page } from '@playwright/test';
import { CREATOR_SESSION, trackErrors, withSession } from './helpers.ts';

/* PPT/PDF to SCORM (code.zip CreateCoursePage) and License Info (Phase 10b, D-29). */

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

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

async function toSlides(page: Page, title: string) {
  await page.getByLabel('Course Title').fill(title);
  await page.locator('#file-upload').setInputFiles({ name: 'deck.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') });
  await page.getByRole('button', { name: /^Continue/ }).click();
  await expect(page.getByRole('heading', { name: 'Global Settings' })).toBeVisible();
  await page.getByRole('switch', { name: 'Bookmarking' }).click();
  await page.getByRole('button', { name: /^Continue/ }).click();
  await expect(page.getByRole('list', { name: 'All Slides' }).getByRole('listitem')).toHaveCount(8, { timeout: 10_000 });
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withSession(page, CREATOR_SESSION);
});

test('PPT/PDF to SCORM: from Create Course, upload, settings, reorder slides, publish, edit again', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/authoring');
  await page.getByRole('button', { name: 'Create New Course' }).click();
  await page.getByRole('dialog').getByRole('button', { name: /PPT\/PDF to SCORM/ }).click();
  await expect(page).toHaveURL(/\/authoring\/courses\/new\/upload$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /PPT\/PDF to SCORM/ })).toHaveAttribute('aria-pressed', 'true');

  await toSlides(page, 'Fire Drill Deck');
  const slides = page.getByRole('list', { name: 'All Slides' });
  await expect(slides.getByRole('listitem').first()).toContainText('Introduction');
  await slides.getByRole('button', { name: /^1\s*Introduction/ }).focus();
  await page.keyboard.press('Alt+ArrowDown');
  await expect(slides.getByRole('listitem').nth(1)).toContainText('Introduction');
  await expect(slides.getByRole('button', { name: /Introduction/ }).first()).toBeFocused();
  await slides.getByRole('button', { name: 'Move Introduction up' }).click();
  await expect(slides.getByRole('listitem').first()).toContainText('Introduction');

  await page.getByRole('button', { name: /Preview Course/ }).click();
  const preview = page.getByRole('dialog', { name: 'Fire Drill Deck' });
  await preview.getByRole('button', { name: 'Next slide' }).click();
  await page.keyboard.press('Escape');
  await expect(preview).toHaveCount(0);

  await page.getByRole('button', { name: /Publish Course/ }).click();
  const done = page.getByRole('dialog', { name: 'Course Published Successfully!' });
  await expect(done).toBeVisible({ timeout: 10_000 });
  await done.getByRole('button', { name: 'View Courses' }).click();
  await expect(page).toHaveURL(/\/authoring\/courses$/);
  const row = page.getByRole('row', { name: /Fire Drill Deck/ });
  await expect(row).toContainText('Published');

  await row.getByRole('button', { name: /edit/i }).first().click();
  await expect(page.getByRole('heading', { name: 'Create New Course', level: 1 })).toBeVisible();
  await expect(page.getByLabel('Course Title')).toHaveValue('Fire Drill Deck');
  errors.expectNone();
});

test('Custom Course Creation opens the Multi-format option (coming soon, as in the source)', async ({ page }) => {
  await page.goto('/authoring');
  await page.getByRole('button', { name: 'Create New Course' }).click();
  await page.getByRole('dialog').getByRole('button', { name: /Custom Course Creation/ }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByText('Multi-format Learning Content', { exact: false }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Try PPT/PDF to SCORM Instead' }).click();
  await expect(page.getByRole('button', { name: /PPT\/PDF to SCORM/ })).toHaveAttribute('aria-pressed', 'true');
});

test('License Info in the header shows usage and the licence rules', async ({ page }) => {
  await page.goto('/authoring/courses');
  await page.getByRole('button', { name: 'License Info' }).click();
  const dialog = page.getByRole('dialog', { name: 'License Management' });
  await expect(dialog.getByRole('progressbar', { name: 'Licenses used' })).toBeVisible();
  await expect(dialog.getByRole('row', { name: /Publish Yes/ })).toBeVisible();
  expect(await axeViolations(page)).toEqual([]);
});

test('the upload page has no WCAG 2.2 AA violations on each step', async ({ page }) => {
  await page.goto('/authoring/courses/new/upload');
  await expect(page.getByRole('heading', { name: 'Create New Course', level: 1 })).toBeVisible();
  expect(await axeViolations(page)).toEqual([]);
  await toSlides(page, 'Accessible deck');
  expect(await axeViolations(page)).toEqual([]);
});
