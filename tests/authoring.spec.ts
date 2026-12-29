import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test, expect, type Page } from '@playwright/test';
import { ADMIN_SESSION, CREATOR_SESSION, trackErrors, withSession } from './helpers.ts';

/*
 * Content Authoring (Content-creation source, Phase 7a). The source specs setup/outline/presentation
 * and the publish half of translation.spec target an older multi-step wizard (design picker,
 * outline step, review step) that HEAD replaced with one Create Course form and the editor, so
 * they fail on the source itself (D-22). These tests cover the same intents on the current UI.
 * translation.spec (publication gate) and translated-preview.spec are kept, with new paths, in
 * authoring-translation.spec.ts.
 */

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const COURSES = 'authoring-courses-v1';
const GENERATE = 15_000;

async function openForm(page: Page) {
  await withSession(page, CREATOR_SESSION);
  await page.goto('/authoring/courses/new');
  await expect(page.getByRole('heading', { name: 'Create Course', level: 1 })).toBeVisible();
}

async function generate(page: Page, title: string) {
  await page.getByPlaceholder('e.g. Introduction to Machine Learning').fill(title);
  await page.getByRole('button', { name: 'Generate Course' }).click();
  await expect(page.getByRole('button', { name: 'Save Draft' })).toBeVisible({ timeout: GENERATE });
}

test.describe('Content Authoring — pages and access', () => {
  test('dashboard and course list render for a Course Creator, with the signed-in name', async ({ page }) => {
    const errors = trackErrors(page);
    await withSession(page, CREATOR_SESSION);
    await page.goto('/authoring');
    await expect(page.getByRole('heading', { name: 'Hello, John' })).toBeVisible();
    await page.getByRole('navigation').getByRole('button', { name: 'Course Authoring' }).click();
    await expect(page).toHaveURL(/\/authoring\/courses$/);
    await expect(page.getByRole('row').filter({ hasText: 'Introduction to SCORM' })).toBeVisible();
    errors.expectNone();
  });

  test('roles outside the module are kept out', async ({ page }) => {
    await withSession(page, ADMIN_SESSION);
    await page.goto('/authoring/courses');
    await expect(page).toHaveURL(/\/dashboard$/); // the role's Home (D-25)
    await expect(page.getByRole('navigation').getByRole('button', { name: 'Course Authoring' })).toHaveCount(0);
  });

  test('the editor opens in workspace mode and Create Course opens from the dashboard', async ({ page }) => {
    await withSession(page, CREATOR_SESSION);
    await page.goto('/authoring');
    await page.getByRole('button', { name: 'Create New Course' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.goto('/authoring/courses/new');
    await expect(page.locator('#main')).toHaveAttribute('data-workspace', 'true');
    await expect(page.getByRole('button', { name: 'Expand navigation' })).toBeVisible();
  });
});

test.describe('Content Authoring — create and edit', () => {
  test('Generate Course needs a title; choosing a template or theme turns its AI choice off', async ({ page }) => {
    await openForm(page);
    await expect(page.getByRole('button', { name: 'Generate Course' })).toBeDisabled();
    await page.getByRole('button', { name: /^Template Selection/ }).click();
    await expect(page.getByRole('button', { name: /^Template Selection AI will choose template/ })).toBeVisible();
    await page.getByRole('button', { name: 'Ocean', exact: true }).click();
    await expect(page.getByRole('button', { name: /^Template Selection AI will choose template/ })).toHaveCount(0);
    await page.getByRole('button', { name: /^Theme & Branding/ }).click();
    await page.getByRole('button', { name: /^Moss/ }).click();
    await expect(page.getByRole('button', { name: /^Theme & Branding AI will choose theme/ })).toHaveCount(0);
    await page.getByPlaceholder('e.g. Introduction to Machine Learning').fill('Design choices');
    await expect(page.getByRole('button', { name: 'Generate Course' })).toBeEnabled();
  });

  test('generated outline can be edited: rename a topic, add a slide and a section', async ({ page }) => {
    const errors = trackErrors(page);
    await openForm(page);
    await generate(page, 'Outline workflow');
    const topics = page.getByRole('button', { name: /^\d+ / });
    const before = await topics.count();
    await page.getByRole('textbox', { name: 'Enter topic title…' }).fill('Updated introduction');
    await expect(page.getByRole('button', { name: '1 Updated introduction' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Updated introduction', level: 2 })).toBeVisible();
    // "New slide" opens the slide library; choosing an unlocked template inserts the slide.
    await page.getByRole('button', { name: 'New slide' }).first().click();
    const library = page.getByRole('dialog', { name: 'Slide library' });
    await library.locator('[role="button"]:not([aria-disabled])').first().click();
    await expect(library).toHaveCount(0);
    await expect(topics).toHaveCount(before + 1);
    const sections = page.getByRole('button', { name: 'Section options' });
    const sectionCount = await sections.count();
    await page.getByRole('button', { name: 'Add section' }).first().click();
    await page.getByRole('menuitem', { name: 'Add blank section' }).click();
    await expect(sections).toHaveCount(sectionCount + 1);
    errors.expectNone();
  });

  test('section tools from the code.zip editor: duplicate a section and regenerate the outline (7b)', async ({ page }) => {
    const errors = trackErrors(page);
    await openForm(page);
    await generate(page, 'Section tools');
    const sections = page.getByRole('button', { name: 'Section options' });
    const count = await sections.count();
    await sections.first().click();
    await page.getByRole('menuitem', { name: 'Duplicate section' }).click();
    await expect(sections).toHaveCount(count + 1);
    await expect(page.getByRole('button', { name: 'Introduction to Section tools (copy)' })).toBeVisible();

    await page.getByRole('textbox', { name: 'Enter topic title…' }).fill('Renamed before regenerating');
    await sections.first().click();
    await page.getByRole('menuitem', { name: 'Regenerate outline' }).click();
    const confirm = page.getByRole('dialog', { name: 'Regenerate outline?' });
    expect(await axeViolations(page)).toEqual([]);
    await confirm.getByRole('button', { name: 'Regenerate' }).click();
    await expect(page.getByRole('button', { name: '1 Course Overview' })).toBeVisible({ timeout: GENERATE });
    await expect(sections).toHaveCount(count);
    await expect(page.getByRole('button', { name: /Renamed before regenerating/ })).toHaveCount(0);
    errors.expectNone();
  });

  test('Save Draft adds the course to My Courses, and Edit reopens it in the editor (D-22)', async ({ page }) => {
    await openForm(page);
    await generate(page, 'Draft round trip');
    await page.getByRole('textbox', { name: 'Enter topic title…' }).fill('Kept after reopening');
    await page.getByRole('button', { name: 'Save Draft' }).click();
    await expect(page.getByText('Draft saved', { exact: true })).toBeVisible();

    await page.goto('/authoring/courses');
    const row = page.getByRole('row').filter({ hasText: 'Draft round trip' });
    await expect(row).toContainText('Draft');
    await row.getByRole('button', { name: /Edit/ }).click();
    await expect(page).toHaveURL(/\/authoring\/courses\/\d+\/edit$/);
    await expect(page.getByRole('button', { name: '1 Kept after reopening' })).toBeVisible();

    // Saving again updates the same course instead of creating another.
    await page.getByRole('button', { name: 'Save Draft' }).click();
    await page.goto('/authoring/courses');
    await expect(page.getByRole('row').filter({ hasText: 'Draft round trip' })).toHaveCount(1);
    const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).filter((c: { name: string }) => c.name === 'Draft round trip'), COURSES);
    expect(saved).toHaveLength(1);
    expect(saved[0].draftDocument.title).toBe('Draft round trip');
  });

  test('course details from the code.zip editor: skill level, industry and AI outcomes are kept with the draft (7b)', async ({ page }) => {
    await openForm(page);
    await page.getByRole('button', { name: 'expert', exact: true }).click();
    await expect(page.getByRole('button', { name: 'expert', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await page.getByLabel('Industry').selectOption('Healthcare');
    await page.getByRole('button', { name: 'AI Generate outcomes' }).click();
    await expect(page.getByRole('textbox', { name: 'Course Outcomes' })).toHaveValue(/Explain the fundamental concepts/);
    await generate(page, 'Detailed course');
    await page.getByRole('button', { name: 'Save Draft' }).click();
    await page.goto('/authoring/courses');
    await page.getByRole('row').filter({ hasText: 'Detailed course' }).getByRole('button', { name: /Edit/ }).click();
    await page.getByRole('button', { name: 'Back to course details' }).click();
    await expect(page.getByRole('button', { name: 'expert', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByLabel('Industry')).toHaveValue('Healthcare');
    await expect(page.getByRole('textbox', { name: 'Course Outcomes' })).toHaveValue(/Demonstrate proficiency/);
  });

  test('Layout & Branding from the code.zip editor: logo, favicon, header/footer text and a custom background reach the slide (7b)', async ({ page }) => {
    const errors = trackErrors(page);
    const png = { name: 'brand.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64') };
    await openForm(page);
    await page.getByRole('button', { name: /^Template Selection/ }).click();
    await page.getByRole('button', { name: 'Custom Template', exact: true }).click();
    await page.locator('input[type=file][accept=".png,.jpg,.jpeg,.svg"]').setInputFiles(png);
    await expect(page.getByText('Logo uploaded')).toBeVisible();
    await page.getByLabel('Upload favicon').setInputFiles(png);
    await expect(page.getByText('brand.png')).toBeVisible();
    await page.getByRole('switch', { name: 'Show header' }).click();
    await page.getByRole('textbox', { name: 'Header text' }).fill('Leadership Academy');
    await page.getByRole('switch', { name: 'Show footer' }).click();
    await page.getByRole('textbox', { name: 'Footer text' }).fill('Internal use');
    await page.getByRole('button', { name: /^Theme & Branding/ }).click();
    await page.getByRole('switch', { name: 'Let AI choose the best theme' }).click();
    await page.getByLabel('Custom background color').fill('#123456');
    expect(await axeViolations(page)).toEqual([]);
    await generate(page, 'Branded course');
    const slide = page.getByTestId('course-presentation').first();
    await expect(slide.locator('.course-slide-header')).toContainText('Leadership Academy');
    await expect(slide.locator('.course-slide-footer')).toContainText('Internal use');
    await expect(slide.getByRole('img', { name: 'Course logo' })).toHaveAttribute('src', /^data:image\/png;base64,/);
    await expect(slide.locator('.course-slide')).toHaveCSS('background-color', 'rgb(18, 52, 86)');
    await page.getByRole('button', { name: 'Save Draft' }).click();
    const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).find((c: { name: string }) => c.name === 'Branded course').draftDocument, COURSES);
    expect(saved).toMatchObject({ faviconName: 'brand.png', customBgColor: '#123456', headerText: 'Leadership Academy', footerText: 'Internal use' });
    expect(saved.faviconData).toMatch(/^data:image\/png;base64,/);
    errors.expectNone();
  });

  test('background music upload and slide duration (already in Content-creation; D-24 7b.5) are kept with the draft', async ({ page }) => {
    await openForm(page);
    await page.getByRole('button', { name: /^Player Settings/ }).click();
    await page.getByRole('switch', { name: 'Background Music' }).click();
    await page.getByRole('button', { name: /^Upload Audio/ }).click();
    await page.locator('input[type=file][accept*="audio"], input[type=file][accept*=".mp3"]').first().setInputFiles({ name: 'calm.mp3', mimeType: 'audio/mpeg', buffer: Buffer.from('ID3') });
    await expect(page.getByText('calm.mp3')).toBeVisible();
    await page.getByRole('spinbutton', { name: 'Slide duration in seconds' }).fill('12');
    expect(await axeViolations(page)).toEqual([]);
    await generate(page, 'Music course');
    await page.getByRole('button', { name: 'Save Draft' }).click();
    const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).find((c: { name: string }) => c.name === 'Music course').draftDocument, COURSES);
    expect(saved).toMatchObject({ backgroundMusic: true, bgMusicAi: false, backgroundMusicFile: 'calm.mp3', slideDuration: 12 });
  });

  test('Edit on a course without saved editor content opens the form with its name', async ({ page }) => {
    await withSession(page, CREATOR_SESSION);
    await page.goto('/authoring/courses');
    await page.getByRole('row').filter({ hasText: 'Technical Business Communication' }).getByRole('button', { name: /Edit/ }).click();
    await expect(page).toHaveURL(/\/authoring\/courses\/3\/edit$/);
    await expect(page.getByPlaceholder('e.g. Introduction to Machine Learning')).toHaveValue('Technical Business Communication');
  });
});

test.describe('Content Authoring — preview and publish', () => {
  test('the preview player shows the slide on the canvas with the same design', async ({ page }) => {
    await openForm(page);
    await generate(page, 'Business communication');
    const canvas = page.getByTestId('course-presentation').first();
    const template = await canvas.getAttribute('data-template');
    const heading = await canvas.locator('h2').first().innerText();
    await page.getByRole('button', { name: 'Preview course' }).click();
    const player = page.getByTestId('course-presentation').last();
    await expect(page.getByTestId('course-presentation')).toHaveCount(2);
    await expect(player).toHaveAttribute('data-template', template ?? '');
    await expect(player.locator('h2').first()).toHaveText(heading);
  });

  test('publishing to an LMS tenant reports success', async ({ page }) => {
    await openForm(page);
    await generate(page, 'Publish flow');
    await page.getByRole('button', { name: 'Publish', exact: true }).click();
    await expect(page.getByText('Publish to LMS', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Publish to Axle KORP' }).click();
    await expect(page.getByText('Course Published!', { exact: true })).toBeVisible({ timeout: 20_000 });
  });
});

async function axeViolations(page: Page) {
  // Entrance animations fade content in; axe would measure contrast mid-fade.
  await page.waitForTimeout(1200);
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getTiming().iterations === Infinity));
  await page.evaluate(() => document.fonts.ready);
  await page.addScriptTag({ content: axeSource });
  const result = await page.evaluate(async () => {
    // @ts-expect-error injected above
    return window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
  });
  return result.violations.map((v: { id: string; nodes: { target: string[]; failureSummary?: string }[] }) => `${v.id}: ${v.nodes.map((n) => `${n.target.join(' ')} [${(n.failureSummary ?? '').split('\n').slice(1).join(' ').trim()}]`).join(', ')}`);
}

test.describe('Content Authoring — accessibility', () => {
  test('the course editor has no WCAG 2.2 AA violations', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openForm(page);
    await generate(page, 'Accessible editor');
    expect(await axeViolations(page)).toEqual([]);
  });

  for (const [name, path] of [
    ['dashboard', '/authoring'],
    ['course list', '/authoring/courses'],
    ['create course form', '/authoring/courses/new'],
    ['translations', '/authoring/courses/1/translations'],
  ] as const) {
    test(`${name} has no WCAG 2.2 AA violations`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await withSession(page, CREATOR_SESSION);
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      expect(await axeViolations(page)).toEqual([]);
    });
  }
});


test('the four dashboard cards are the same height', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await withSession(page, CREATOR_SESSION);
  await page.goto('/authoring');
  const row = page.getByText('Recently Created Course').locator('xpath=ancestor::div[contains(@class,"grid")][1]');
  await expect(row).toBeVisible();
  const heights = await row.evaluate((g) => [...g.children].map((c) => Math.round(c.firstElementChild!.getBoundingClientRect().height)));
  expect(heights).toHaveLength(4);
  expect(new Set(heights).size).toBe(1);
});

for (const width of [1920, 1440]) {
  test(`at ${width}px the dashboard cards have no empty space below their content`, async ({ page }) => {
    // D-37: equal heights alone left the stat cards padded out to the taller "Recently Created Course".
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await withSession(page, CREATOR_SESSION);
    await page.goto('/authoring');
    const row = page.getByText('Recently Created Course').locator('xpath=ancestor::div[contains(@class,"grid")][1]');
    await expect(row).toBeVisible();
    const spare = await row.evaluate((g) =>
      [...g.children].map((c) => {
        const card = c.firstElementChild as HTMLElement;
        const cs = getComputedStyle(card);
        const content = [...card.children].reduce((sum, e) => sum + e.getBoundingClientRect().height, 0);
        return Math.round(card.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - content);
      }),
    );
    // "Recently Created Course" spreads its two parts apart, so it may have a little room between them.
    for (const s of spare.slice(0, 3)) expect(s).toBeLessThanOrEqual(2);
    expect(spare[3]).toBeLessThanOrEqual(16);
  });
}
