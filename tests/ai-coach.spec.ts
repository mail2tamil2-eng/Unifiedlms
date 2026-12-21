import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test, expect, type Page } from '@playwright/test';
import JSZip from 'jszip';
import { asDemoRole, CREATOR_SESSION, trackErrors, withSession } from './helpers.ts';

/*
 * Adapted from the AI Coach source specs (tests/coach.spec.ts, source-form.spec.ts,
 * source-preview.spec.ts at 6a36854). The source specs were stale against their own HEAD:
 * the "Preview role" select, Coach Settings and the per-row preview/view buttons were removed
 * on purpose upstream (16cfbb8, 6a36854). Role switching now goes through the platform session,
 * and the coach pages are routes: /ai-coach/sources, /ai-coach/conversations, /ai-coach/courses.
 */

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const STORE = 'axle-ai-coach-v1';
const sourceFor = (page: Page, courseId: string) =>
  page.evaluate(([key, id]) => JSON.parse(localStorage.getItem(key)!).sources.find((s: { courseId: string }) => s.courseId === id), [STORE, courseId] as const);

async function openAsAdmin(page: Page) {
  await withSession(page, CREATOR_SESSION);
  await page.goto('/ai-coach');
  await expect(page).toHaveURL(/\/ai-coach\/sources$/);
}

async function switchRole(page: Page, role: string) {
  await page.evaluate((r) => localStorage.setItem('axle.platform.demo-role', JSON.stringify(r)), role);
}

async function startDraft(page: Page) {
  await page.getByRole('button', { name: 'Add Knowledge Source' }).click();
  await page.getByLabel('Course Category', { exact: false }).selectOption('Technology');
  await page.getByLabel('Course Title', { exact: false }).selectOption('c9');
}

test.describe('AI Coach — admin', () => {
  test.beforeEach(async ({ page }) => openAsAdmin(page));

  test('editing keeps live content, duplicates are rejected, and publishing clears the live notice', async ({ page }) => {
    await page.getByRole('button', { name: 'Add Knowledge Source' }).click();
    await page.getByLabel('Course Category', { exact: false }).selectOption('Soft Skills');
    await page.getByLabel('Course Title', { exact: false }).selectOption('c1');
    await page.getByLabel('Knowledge Content', { exact: false }).fill('New communication content.');
    await page.getByRole('button', { name: 'Save and Preview' }).click();
    await expect(page.getByRole('alert')).toContainText('already has a knowledge source');
    await page.getByRole('button', { name: 'Cancel', exact: true }).click();

    const row = page.getByRole('row').filter({ hasText: 'Leadership Skills' });
    await row.getByRole('button', { name: 'Edit source', exact: true }).click();
    await page.getByLabel('Knowledge Content', { exact: false }).fill('Leadership begins with trust and clear goals.');
    await page.getByRole('button', { name: 'Save and Preview', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Preview AI Coach' })).toBeVisible({ timeout: 10_000 });
    await page.getByRole('button', { name: 'All Knowledge Sources' }).click();
    await expect(row).toContainText('Previous version live');

    await row.getByRole('button', { name: 'Leadership Skills' }).click();
    await page.getByRole('button', { name: 'Preview Coach' }).click();
    await page.getByRole('button', { name: 'Publish', exact: true }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Publish', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Published', exact: true })).toBeDisabled();
    await page.getByRole('button', { name: 'All Knowledge Sources' }).click();
    await expect(row).toContainText('Published');
    await expect(row).not.toContainText('Previous version live');
  });

  test('authoring page saves a draft, previews edits and publishes on approval', async ({ page }) => {
    await startDraft(page);
    await expect(page.getByRole('heading', { name: 'Add Knowledge Source' })).toBeVisible();
    await page.getByLabel('Knowledge Content', { exact: false }).fill('Excel formulas calculate totals.');
    await page.getByRole('button', { name: 'Save and Preview', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Preview AI Coach' })).toBeVisible({ timeout: 10_000 });
    await page.getByLabel('Ask your coach').fill('Explain Excel formulas');
    await page.getByRole('button', { name: 'Send question' }).click();
    await expect(page.getByRole('log')).toContainText('Excel formulas calculate totals.');
    expect((await sourceFor(page, 'c9')).published).toBeUndefined();

    await page.getByRole('button', { name: 'Edit Knowledge Source' }).click();
    await expect(page.getByLabel('Knowledge Content', { exact: false })).toHaveValue('Excel formulas calculate totals.');
    await page.getByLabel('Knowledge Content', { exact: false }).fill('Excel formulas calculate totals and averages.');
    await page.getByRole('button', { name: 'Save and Preview' }).click();
    await expect(page.getByRole('heading', { name: 'Preview AI Coach' })).toBeVisible({ timeout: 10_000 });
    await expect(page.getByRole('log')).not.toContainText('Excel formulas calculate totals.');
    await page.getByLabel('Ask your coach').fill('Explain Excel formulas');
    await page.getByRole('button', { name: 'Send question' }).click();
    await expect(page.getByRole('log')).toContainText('Excel formulas calculate totals and averages.');

    await page.getByRole('button', { name: 'Publish', exact: true }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Publish', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Published', exact: true })).toBeDisabled();
    expect((await sourceFor(page, 'c9')).published).toBe('Excel formulas calculate totals and averages.');

    await page.setViewportSize({ width: 390, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.getByRole('button', { name: 'Edit Knowledge Source' }).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });

  test('removing a document clears the upload and the same file can be chosen again', async ({ page }) => {
    await startDraft(page);
    await page.getByRole('radio', { name: 'Upload document' }).check();
    const input = page.getByLabel('Knowledge document');
    const file = { name: 'excel.txt', mimeType: 'text/plain', buffer: Buffer.from('Excel formulas calculate totals.') };
    await input.setInputFiles(file);
    await page.getByRole('button', { name: 'Remove document' }).click();
    await expect(input).toHaveValue('');
    await expect(page.getByRole('button', { name: 'Remove document' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Save and Preview' }).click();
    await expect(page.getByRole('alert')).toContainText('Upload one knowledge document');
    await input.setInputFiles(file);
    await page.getByRole('button', { name: 'Save and Preview' }).click();
    await expect(page.getByRole('heading', { name: 'Preview AI Coach' })).toBeVisible({ timeout: 10_000 });
    await page.getByRole('button', { name: 'Edit Knowledge Source', exact: true }).click();
    await page.getByRole('button', { name: 'Remove document' }).click();
    await page.getByRole('button', { name: 'Save and Preview', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText('Upload one knowledge document');
  });

  test('TXT extraction, failed PDF processing and delete', async ({ page }) => {
    await startDraft(page);
    await page.getByRole('radio', { name: 'Upload document' }).check();
    await page.getByLabel('Knowledge document').setInputFiles({ name: 'excel.txt', mimeType: 'text/plain', buffer: Buffer.from('Excel formulas help you calculate totals and averages.') });
    await page.getByRole('button', { name: 'Save and Preview' }).click();
    await expect(page.getByRole('heading', { name: 'Preview AI Coach' })).toBeVisible({ timeout: 10_000 });
    await page.getByRole('button', { name: 'All Knowledge Sources' }).click();

    const row = page.getByRole('row').filter({ hasText: 'Excel for Analysts' });
    await expect(row).toContainText('Draft');
    await row.getByRole('button', { name: 'Excel for Analysts' }).click();
    await expect(page.getByText('Excel formulas help you calculate totals and averages.')).toBeVisible();
    await page.getByRole('button', { name: 'Edit Source', exact: true }).click();
    await page.getByLabel('Knowledge document').setInputFiles({ name: 'excel.pdf', mimeType: 'application/pdf', buffer: Buffer.from('not a PDF') });
    await page.getByRole('button', { name: 'Save and Preview' }).click();
    await expect(page.getByText('Processing failed', { exact: true })).toBeVisible({ timeout: 10_000 });
    await expect(page.getByRole('button', { name: 'Preview Coach' })).toBeDisabled();

    await page.getByRole('button', { name: 'All Knowledge Sources' }).click();
    await row.getByRole('button', { name: 'Delete source' }).click();
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(row).toHaveCount(0);
  });

  test('DOCX text is extracted (jszip is loaded on demand)', async ({ page }) => {
    const zip = new JSZip();
    zip.file('word/document.xml', '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Pivot tables summarise large data sets.</w:t></w:r></w:p></w:body></w:document>');
    const buffer = await zip.generateAsync({ type: 'nodebuffer' });
    await startDraft(page);
    await page.getByRole('radio', { name: 'Upload document' }).check();
    await page.getByLabel('Knowledge document').setInputFiles({ name: 'excel.docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', buffer });
    await page.getByRole('button', { name: 'Save and Preview' }).click();
    await expect(page.getByRole('heading', { name: 'Preview AI Coach' })).toBeVisible({ timeout: 10_000 });
    expect((await sourceFor(page, 'c9')).content).toContain('Pivot tables summarise large data sets.');
  });

  test('conversation history filters down to no records', async ({ page }) => {
    await page.getByRole('navigation').getByRole('button', { name: 'Conversation History' }).click();
    await expect(page).toHaveURL(/\/ai-coach\/conversations$/);
    await page.getByLabel('Search learner').fill('no such person');
    await expect(page.getByText('No conversation records found.')).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
});

test.describe('AI Coach — learner', () => {
  test('deactivating a coach hides it from learners until reactivated', async ({ page }) => {
    await openAsAdmin(page);
    const row = page.getByRole('row').filter({ hasText: 'Leadership Skills' });
    await row.getByRole('button', { name: 'Deactivate coach' }).click();
    await page.getByRole('button', { name: 'Deactivate', exact: true }).click();
    await expect(row).toContainText('Inactive');

    await switchRole(page, 'learner');
    await page.goto('/ai-coach');
    await expect(page).toHaveURL(/\/ai-coach\/courses$/);
    await page.locator('article').filter({ hasText: 'Leadership Skills' }).getByRole('button', { name: 'Open Course' }).click();
    await expect(page.getByRole('button', { name: /^Ask / })).toHaveCount(0);

    await switchRole(page, 'course_creator');
    await page.goto('/ai-coach/sources');
    await row.getByRole('button', { name: 'Reactivate coach' }).click();
    await page.getByRole('button', { name: 'Reactivate', exact: true }).click();
    await expect(row).toContainText('Published');
  });

  test('learner chats, assessments block answers, and only admins see the history', async ({ page }) => {
    await asDemoRole(page, 'learner');
    await page.goto('/ai-coach');
    await expect(page).toHaveURL(/\/ai-coach\/courses$/);
    await expect(page.getByRole('navigation').getByRole('button', { name: 'Conversation History' })).toHaveCount(0);

    await page.locator('article').filter({ hasText: 'Leadership Skills' }).getByRole('button', { name: 'Open Course' }).click();
    await page.getByRole('button', { name: /^Ask / }).click();
    await page.getByLabel('Ask your coach').fill('What is leadership?');
    await page.getByRole('button', { name: 'Send question' }).click();
    await expect(page.getByRole('log')).toContainText('Leadership is the ability');
    await page.getByRole('button', { name: 'Close', exact: true }).click();

    // Reopening starts a fresh conversation.
    await page.getByRole('button', { name: /^Ask / }).click();
    await expect(page.getByRole('log')).not.toContainText('What is leadership?');
    await page.getByRole('button', { name: 'Close', exact: true }).click();

    await page.getByRole('tab', { name: 'Knowledge Check' }).click();
    await page.getByRole('button', { name: /^Ask / }).click();
    await page.getByLabel('Ask your coach').fill('What is leadership?');
    await page.getByRole('button', { name: 'Send question' }).click();
    await expect(page.getByRole('log')).toContainText("can't provide the answer to an active assessment");
    await page.getByRole('button', { name: 'Close', exact: true }).click();

    // A learner cannot reach the admin pages by URL.
    await page.goto('/ai-coach/conversations');
    await expect(page).toHaveURL(/\/dashboard$/); // the learner's Home (D-25)

    await switchRole(page, 'tenant_admin');
    await page.goto('/ai-coach/conversations');
    await page.getByLabel('Filter course').selectOption('c2');
    await page.getByLabel('Search learner').fill('Kavya');
    await expect(page.getByRole('button', { name: 'View', exact: true })).toHaveCount(2);
    await page.getByRole('button', { name: 'View', exact: true }).first().click();
    // Conversation details no longer show a "Blocked" label upstream (6a36854); the refusal itself is shown.
    await expect(page.getByRole('heading', { name: 'Conversation Details' })).toBeVisible();
    await expect(page.getByText("can't provide the answer to an active assessment").first()).toBeVisible();
  });
});

test.describe('AI Coach — access', () => {
  test('roles outside the module are kept out', async ({ page }) => {
    await asDemoRole(page, 'trainer');
    await page.goto('/ai-coach/sources');
    await expect(page).toHaveURL(/\/dashboard$/); // the trainer's Home (D-25)
    await expect(page.getByRole('navigation').getByRole('button', { name: 'AI Coach' })).toHaveCount(0);
  });

  test('admin roles cannot open the learner course page', async ({ page }) => {
    await withSession(page, CREATOR_SESSION);
    await page.goto('/ai-coach/courses');
    await expect(page).toHaveURL(/\/$/);
  });
});

test.describe('AI Coach — accessibility', () => {
  for (const [name, setup, path] of [
    ['knowledge sources', (p: Page) => withSession(p, CREATOR_SESSION), '/ai-coach/sources'],
    ['conversation history', (p: Page) => withSession(p, CREATOR_SESSION), '/ai-coach/conversations'],
    ['learner courses', (p: Page) => asDemoRole(p, 'learner'), '/ai-coach/courses'],
  ] as const) {
    test(`${name} has no WCAG 2.2 AA violations and no runtime errors`, async ({ page }) => {
      const errors = trackErrors(page);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await setup(page);
      await page.goto(path);
      await expect(page.locator('.coach-module')).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await page.addScriptTag({ content: axeSource });
      const result = await page.evaluate(async () => {
        // @ts-expect-error injected above
        return window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
      });
      expect(result.violations.map((v: { id: string; nodes: { target: string[] }[] }) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
      errors.expectNone();
    });
  }
});
