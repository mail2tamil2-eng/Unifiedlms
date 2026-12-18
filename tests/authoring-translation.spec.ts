import fs from 'node:fs/promises';
import { test, expect, type Page } from '@playwright/test';
import JSZip from 'jszip';
import { CREATOR_SESSION, trackErrors, withSession } from './helpers.ts';

/*
 * Ported from the Content-creation source: translation.spec (first test) and translated-preview.spec,
 * which both pass on the source HEAD. Only the paths (/courses → /authoring/courses), the session
 * set-up and the Node-only JSZip/fs imports changed; the steps and assertions are the source's.
 * The source's second translation test drives an older editor wizard and fails on the source (D-22).
 */

test.setTimeout(90_000);

async function openCourses(page: Page) {
  await withSession(page, CREATOR_SESSION);
  await page.goto('/authoring/courses');
}

test('publication gate, approval revisions, separate packages and source preservation', async ({ page }) => {
  const errors = trackErrors(page);
  await openCourses(page);
  await expect(page.getByRole('button', { name: 'Translate Technical Business Communication', exact: true })).toBeDisabled();
  await page.goto('/authoring/courses/3/translations');
  await expect(page.getByText('Publish the course to enable translation.')).toBeVisible();
  await page.goto('/authoring/courses');
  const row = page.getByRole('row').filter({ hasText: 'Technical Business Communication' });
  await row.locator('button[title="Publish Course"]').click();
  await expect(page.getByRole('button', { name: 'Translate Technical Business Communication', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'Translate Introduction to SCORM', exact: true }).click();
  await expect(page).toHaveURL(/\/authoring\/courses\/\d+\/translations$/);
  await page.getByRole('radio', { name: 'Tamil', exact: true }).check();

  await page.getByRole('button', { name: 'Start translation', exact: true }).click();
  const generate = page.getByRole('button', { name: 'Generate SCORM package', exact: true });
  await expect(generate).toBeDisabled();
  async function approve() {
    await page.getByRole('button', { name: 'Preview translated course', exact: true }).click();
    await expect(page.getByTestId('translated-course-preview')).toBeVisible();
    await page.getByRole('button', { name: 'Review & approve', exact: true }).click();
    await page.getByRole('checkbox', { name: 'I have reviewed all translated content and approve this language version.' }).check();
    await page.getByRole('button', { name: 'Approve translation', exact: true }).click();
  }

  type Output = { filename: string; source: Record<string, unknown> & { settings: unknown; sections: Section[] }; course: Record<string, unknown> & { title: string; settings: unknown; sections: Section[] } };
  type Section = { id: string; topics: { id: string; slideType: string; points?: number; options?: { correct?: boolean }[] }[] };
  const outputs: Record<string, Output> = {};
  for (const language of ['Tamil', 'French']) {
    if (language === 'French') {
      await page.getByRole('radio', { name: 'French', exact: true }).check();
      await expect(page.getByRole('radio', { name: 'Tamil', exact: true })).not.toBeChecked();
      await expect(page.locator('input[name="target-language"]:checked')).toHaveCount(1);
      await expect(generate).toBeDisabled();
      await page.getByRole('button', { name: 'Start translation', exact: true }).click();
      await page.locator('textarea').first().fill('Formation traduite');
    }
    await approve();
    await expect(generate).toBeEnabled();
    await generate.click();
    const wait = page.waitForEvent('download');
    await page.getByRole('button', { name: `Download ${language} SCORM`, exact: true }).click();
    const download = await wait;
    const zip = await JSZip.loadAsync(await fs.readFile(await download.path()));
    expect(Object.keys(zip.files)).toEqual(expect.arrayContaining(['imsmanifest.xml', 'index.html', 'course.json', 'source.json', 'translation.json']));
    outputs[language] = {
      filename: download.suggestedFilename(),
      source: JSON.parse(await zip.file('source.json')!.async('string')),
      course: JSON.parse(await zip.file('course.json')!.async('string')),
    };
  }
  expect(outputs.Tamil.filename).not.toBe(outputs.French.filename);
  expect(outputs.French.course.title).toBe('Formation traduite');
  expect(outputs.Tamil.source).toEqual(outputs.French.source);
  const shape = (sections: Section[]) => sections.map((s) => [s.id, s.topics.map((t) => [t.id, t.slideType, t.points, t.options?.map((o) => o.correct)])]);
  for (const result of Object.values(outputs)) {
    expect(result.course.settings).toEqual(result.source.settings);
    expect(shape(result.course.sections)).toEqual(shape(result.source.sections));
  }
  await page.getByRole('button', { name: 'Edit translated content', exact: true }).click();
  await page.locator('textarea').first().fill('Version révisée');
  await expect(generate).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Download French SCORM', exact: true })).toHaveCount(0);
  await approve();
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Regenerate translation', exact: true }).click();
  await expect(generate).toBeDisabled();
  await expect(page.locator('textarea').first()).not.toHaveValue('Version révisée');
  await page.reload();
  await expect(page.getByRole('radio', { name: 'French', exact: true })).toBeChecked();
  await expect(page.getByRole('button', { name: 'French Needs review', exact: true })).toBeVisible();
  await expect(generate).toBeDisabled();
  await page.getByRole('radio', { name: 'Tamil', exact: true }).check();
  await expect(page.getByRole('button', { name: 'Tamil Approved', exact: true })).toBeVisible();
  await expect(generate).toBeEnabled();
  errors.expectNone();
});

test('translation preview keeps published design and renders selected language and edits', async ({ page }) => {
  const errors = trackErrors(page);
  await openCourses(page);
  await page.evaluate(() => {
    const courses = JSON.parse(localStorage.getItem('authoring-courses-v1')!);
    courses[0].sourceSnapshot = {
      title: 'Safety essentials',
      sections: [{ id: 's1', title: 'Introduction', description: '', topics: [
        { id: 't1', title: 'Course Overview', slideType: 'title-bullets', content: 'Welcome', bullets: ['Check your equipment', 'Follow instructions'] },
        { id: 't2', title: 'Learning Objectives', slideType: 'audio', audioScript: 'Listen carefully' },
      ] }],
      settings: { presentationSettings: { template: 'royal-purple', primary: '#6d28d9', accent: '#d4a843', background: '#111827', font: 'Arial', buttonStyle: 'pill', layout: 'single' } },
    };
    localStorage.setItem('authoring-courses-v1', JSON.stringify(courses));
  });
  await page.goto('/authoring/courses/1/translations');
  await page.getByRole('radio', { name: 'Tamil', exact: true }).check();
  await page.getByRole('button', { name: 'Start translation', exact: true }).click();
  await page.locator('textarea').first().fill('பாதுகாப்பு பயிற்சி');
  await page.getByRole('button', { name: 'Preview translated course', exact: true }).click();
  const preview = page.getByTestId('translated-course-preview');
  const slide = preview.getByTestId('course-presentation');
  await expect(preview.locator('[lang="ta"]')).toBeVisible();
  await expect(slide).toHaveAttribute('data-template', 'royal-purple');
  await expect(slide.locator('.course-slide')).toHaveCSS('background-color', 'rgb(17, 24, 39)');
  await expect(slide).toContainText('பாதுகாப்பு பயிற்சி');
  await expect(slide.locator('h2')).toHaveText('பாடத்தின் கண்ணோட்டம்');
  await expect(slide.locator('li').first()).toContainText('பாட உள்ளடக்கம்');
  await expect(page.getByRole('button', { name: 'Previous translated slide' })).toBeDisabled();
  await page.getByRole('button', { name: 'Next translated slide' }).click();
  await expect(slide).toContainText('Listen carefully');
  await expect(page.getByRole('button', { name: 'Next translated slide' })).toBeDisabled();
  await page.getByRole('radio', { name: 'French', exact: true }).check();
  await page.getByRole('button', { name: 'Start translation', exact: true }).click();
  await page.getByRole('button', { name: 'Preview translated course', exact: true }).click();
  await expect(preview.locator('[lang="fr"]')).toBeVisible();
  await expect(slide.locator('h2')).toHaveText('Présentation du cours');
  await expect(slide).not.toContainText('பாதுகாப்பு பயிற்சி');
  await expect(slide).toHaveAttribute('data-template', 'royal-purple');
  errors.expectNone();
});

/*
 * Q-06 (approved): publishing from the editor records the course as published, with the snapshot its
 * translations start from. Follows the source's second translation test, whose wizard steps no longer exist.
 */
test('publishing from the editor exposes translation and preserves the published snapshot', async ({ page }) => {
  const errors = trackErrors(page);
  await withSession(page, CREATOR_SESSION);
  await page.goto('/authoring/courses/new');
  await page.getByPlaceholder('e.g. Introduction to Machine Learning').fill('Review workflow course');
  await page.getByRole('button', { name: 'Generate Course' }).click();
  await page.getByRole('button', { name: 'Publish', exact: true }).click({ timeout: 15_000 });
  await expect(page.getByRole('button', { name: 'Translate course', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Publish to Axle KORP' }).click();
  await expect(page.getByText('Course Published!', { exact: true })).toBeVisible({ timeout: 20_000 });
  await page.getByRole('button', { name: 'Translate course', exact: true }).click();
  await expect(page).toHaveURL(/\/authoring\/courses\/\d+\/translations$/);
  await expect(page.getByText('Publish the course to enable translation.')).toHaveCount(0);
  await page.getByRole('radio', { name: 'Tamil', exact: true }).check();
  await page.getByRole('button', { name: 'Start translation', exact: true }).click();
  await page.locator('textarea').first().fill('Edited translation');
  await page.getByRole('link', { name: '← Back to My Courses', exact: true }).click();
  await expect(page.getByRole('row').filter({ hasText: 'Review workflow course' })).toContainText('Published');
  await page.getByRole('button', { name: 'Translate Review workflow course', exact: true }).click();
  await page.getByRole('button', { name: 'Tamil Needs review', exact: true }).click();
  await expect(page.locator('textarea').first()).toHaveValue('Edited translation');
  const course = await page.evaluate(() => JSON.parse(localStorage.getItem('authoring-courses-v1')!).find((c: { name: string }) => c.name === 'Review workflow course'));
  expect(course.status).toBe('published');
  expect(course.publishedVersion).toBe(1);
  expect(course.sourceSnapshot.title).toBe('Review workflow course');
  expect(course.sourceSnapshot.sections.length).toBe(course.draftDocument.sections.length);
  expect(course.sourceSnapshot.settings.selectedTemplate).toBe(course.sourceSnapshot.settings.presentationSettings.template);
  expect(course.sourceSnapshot.settings.bookmarking).toBe(true);
  errors.expectNone();
});

test('publishing a new course from the editor needs a free licence', async ({ page }) => {
  await withSession(page, CREATOR_SESSION);
  await page.goto('/authoring/courses');
  await page.evaluate(() => {
    const courses = JSON.parse(localStorage.getItem('authoring-courses-v1')!);
    const filler = Array.from({ length: 50 }, (_, i) => ({ ...courses[0], id: 1000 + i, name: `Licensed ${i}`, status: 'published', hasBeenPublished: true }));
    localStorage.setItem('authoring-courses-v1', JSON.stringify([...courses, ...filler]));
  });
  await page.goto('/authoring/courses/new');
  await page.getByPlaceholder('e.g. Introduction to Machine Learning').fill('Over the limit');
  await page.getByRole('button', { name: 'Generate Course' }).click();
  await page.getByRole('button', { name: 'Publish', exact: true }).click({ timeout: 15_000 });
  await expect(page.getByText('License limit reached')).toBeVisible();
  await expect(page.getByText('Publish to LMS', { exact: true })).toHaveCount(0);
});
