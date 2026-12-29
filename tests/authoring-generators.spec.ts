import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { expect, test, type Page } from '@playwright/test';
import { CREATOR_SESSION, trackErrors, withSession } from './helpers.ts';

/* AI Course Generator and AI Quiz Generator (code.zip, Phase 10a, D-29). */

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

async function axeViolations(page: Page) {
  // Wait for the pages' entrance fades, so contrast is measured on the final colours.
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
  await withSession(page, CREATOR_SESSION);
});

test('AI Course Generator: details, topic outline, generated course, publish', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/authoring');
  await page.getByRole('button', { name: 'AI Course Generator' }).click();
  await expect(page).toHaveURL(/\/authoring\/ai-course-generator$/);
  await expect(page.getByRole('heading', { name: 'AI Course Generator', level: 1 })).toBeVisible();

  const next = page.getByRole('button', { name: /^Continue/ });
  await expect(next).toBeDisabled();
  await page.getByLabel('Course Name').fill('Fire Safety Basics');
  await page.getByLabel('Course Category').selectOption({ index: 1 });
  await page.getByPlaceholder(/Enter or paste your source content/).fill('Fire safety: exits, extinguishers, alarms.');
  await page.getByPlaceholder(/Define the learning goals/).fill('Know the evacuation route');
  await page.getByRole('switch', { name: 'Include Quiz for Topics' }).click();
  await expect(page.getByRole('switch', { name: 'Include Quiz for Topics' })).toHaveAttribute('aria-checked', 'true');
  await page.getByRole('switch', { name: 'Final Quiz' }).click();
  await next.click();

  await expect(page.getByText('Final Exam / Quiz')).toBeVisible({ timeout: 10_000 });
  await page.getByRole('button', { name: /Generate Course/ }).last().click();
  await expect(page.getByRole('heading', { name: 'Fire Safety Basics', level: 2 })).toBeVisible({ timeout: 10_000 });

  await page.locator('#generated-course button[title="Delete"]').first().click();
  const confirm = page.getByRole('dialog');
  await expect(confirm).toContainText('This action cannot be undone.');
  await page.keyboard.press('Escape');
  await expect(confirm).toHaveCount(0);

  await page.getByRole('button', { name: /^Publish/ }).click();
  const done = page.getByRole('dialog', { name: 'Course Published Successfully!' });
  await expect(done).toBeVisible({ timeout: 10_000 });
  await done.getByRole('button', { name: 'Create a new course' }).click();
  await expect(page.getByLabel('Course Name')).toHaveValue('');
  errors.expectNone();
});

test('AI Quiz Generator: token notice, generate, delete, translate, history', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/authoring/ai-quiz-generator');
  await expect(page.getByRole('heading', { name: 'AI Quiz Generator', level: 1 })).toBeVisible();
  await page.getByLabel('Source Text').fill('Fire safety: exits, extinguishers, alarms and drills.');
  await page.getByRole('button', { name: /^Generate Questions/ }).click();
  const notice = page.getByRole('dialog', { name: 'Token Usage Notice' });
  await notice.getByRole('button', { name: 'Cancel' }).click();
  await expect(notice).toHaveCount(0);
  await page.getByRole('button', { name: /^Generate Questions/ }).click();
  await notice.getByRole('button', { name: 'Generate Questions' }).click();
  await expect(page.getByText('Questions Generated Successfully!')).toBeVisible({ timeout: 10_000 });

  await page.getByRole('checkbox', { name: 'Select question 1' }).check();
  await page.getByRole('button', { name: 'Delete Selected' }).click();
  await page.getByRole('dialog', { name: 'Delete 1 selected question?' }).getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('1 question deleted')).toBeVisible();

  await page.getByRole('button', { name: /^Translate$/ }).click();
  await page.getByRole('button', { name: /Tamil/ }).click();
  await expect(page.getByRole('button', { name: /Tamil/ })).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('button', { name: 'View History' }).click();
  await expect(page.getByRole('button', { name: 'Hide History' })).toBeVisible();
  errors.expectNone();
});

for (const path of ['/authoring/ai-course-generator', '/authoring/ai-quiz-generator']) {
  test(`${path} has no WCAG 2.2 AA violations`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await axeViolations(page)).toEqual([]);
  });
}
