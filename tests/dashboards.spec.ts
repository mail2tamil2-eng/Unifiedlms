import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { expect, test, type Page } from '@playwright/test';
import { asDemoRole, ADMIN_SESSION, CREATOR_SESSION, trackErrors, withSession } from './helpers.ts';

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

async function axeViolations(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.addScriptTag({ content: axeSource });
  const result = await page.evaluate(async () => {
    // @ts-expect-error injected above
    return window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
  });
  return result.violations.map((v: { id: string; nodes: { target: string[] }[] }) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

/** Second-row widgets per role, as in the Figma frames (D-25). */
const ROLE_WIDGETS = {
  learner: ['My Skills', 'Courses Expected to Expire', 'Upcoming Events'],
  trainer: ['Upcoming Events', 'Courses Expected to Expire', 'ILT Man-hours'],
  reporting_manager: ['Courses Expected to Expire', 'Upcoming Events'],
  tenant_admin: ['Courses Expected to Expire', 'Upcoming Events'],
} as const;

test.describe('Role dashboards — Dashboard tab', () => {
  for (const [role, widgets] of Object.entries(ROLE_WIDGETS)) {
    test(`${role}: Home opens the dashboard with the Figma widgets and no WCAG 2.2 AA violations`, async ({ page }) => {
      const errors = trackErrors(page);
      await asDemoRole(page, role);
      await page.goto('/');
      await expect(page).toHaveURL('/dashboard');
      await expect(page.getByRole('heading', { level: 1, name: 'Welcome Site!' })).toBeVisible();
      await expect(page.getByRole('list', { name: 'Your courses' })).toContainText('eLearning Courses21 completed of 21/140');
      for (const name of ['Leaderboard', 'Learning Hours', ...widgets]) {
        await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
      }
      await expect(page.getByRole('img', { name: /Learning Hours by type, in hours: E-learning 3.5, Classroom 1.8, Virtual 1.15/ })).toBeVisible();
      // Sidebar Home is the dashboard and stays current on it.
      await expect(page.getByRole('complementary', { name: 'Main navigation' }).getByRole('button', { name: 'Home', exact: true })).toHaveAttribute('aria-current', 'page');
      expect(await axeViolations(page)).toEqual([]);
      errors.expectNone();
    });
  }

  test('the learner sees their place on the leaderboard and My Skills progress', async ({ page }) => {
    await asDemoRole(page, 'learner');
    await page.goto('/dashboard');
    const board = page.getByRole('list', { name: 'Leaderboard' });
    await expect(board.locator('[aria-current="true"]')).toContainText('Prakash (you)1,300 pts');
    await expect(page.getByRole('img', { name: '58% of current role skills achieved' })).toBeVisible();
    await expect(page.getByRole('list', { name: 'Career path: Sales Leadership' }).locator('[aria-current="step"]')).toContainText('Sales Executive');
    await expect(page.getByText('Next role: 9 of 15 skills ready')).toBeVisible();
  });

  test('Site Admin lands on the dashboard; Course Creator keeps the module list', async ({ page, browser }) => {
    await withSession(page, ADMIN_SESSION);
    await page.goto('/');
    await expect(page).toHaveURL('/dashboard');

    const creator = await browser.newPage();
    await withSession(creator, CREATOR_SESSION);
    await creator.goto('/');
    await expect(creator).toHaveURL('/');
    await expect(creator.getByRole('heading', { name: 'Your modules' })).toBeVisible();
    await expect(creator.getByRole('complementary', { name: 'Main navigation' }).getByRole('button', { name: 'Home', exact: true })).toHaveAttribute('aria-current', 'page');
    await creator.goto('/dashboard');
    await expect(creator).toHaveURL('/');
    await creator.close();
  });

  for (const width of [1024, 768]) {
    test(`learner dashboard fits ${width} px without horizontal scrolling`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await asDemoRole(page, 'learner');
      await page.goto('/dashboard');
      await expect(page.getByRole('heading', { name: 'My Skills' })).toBeVisible();
      const overflow = await page.locator('#main').evaluate((m) => m.scrollWidth - m.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});

test.describe('Trainer — Training Analytics', () => {
  test('the tab shows the three Figma sections with their values and no WCAG 2.2 AA violations', async ({ page }) => {
    const errors = trackErrors(page);
    await asDemoRole(page, 'trainer');
    await page.goto('/dashboard');
    const tabs = page.getByRole('navigation', { name: 'Dashboard pages' });
    await expect(tabs.getByRole('link')).toHaveText(['Dashboard', 'Training Analytics']);
    await tabs.getByRole('link', { name: 'Training Analytics' }).click();
    await expect(page).toHaveURL('/dashboard/training-analytics');
    await expect(tabs.getByRole('link', { name: 'Training Analytics' })).toHaveAttribute('aria-current', 'page');
    for (const section of ['E-Learning Courses', 'ILT Trainings', 'My Mentees']) {
      await expect(page.getByRole('heading', { level: 2, name: section })).toBeVisible();
    }
    await expect(page.getByRole('img', { name: 'Course completion progress: Completed 78, In Progress 24, Not Started 18' })).toBeVisible();
    await expect(page.getByRole('img', { name: /Mentees by completion\. On Track 45, Needs Attention 28, At Risk 12/ })).toBeVisible();
    await expect(page.getByText('83 Mandatory Courses')).toBeVisible();
    expect(await axeViolations(page)).toEqual([]);
    errors.expectNone();
  });

  test('other roles do not get the tab and are sent Home from its URL', async ({ page }) => {
    await asDemoRole(page, 'learner');
    await page.goto('/dashboard/training-analytics');
    await expect(page).toHaveURL('/dashboard');
    await expect(page.getByRole('navigation', { name: 'Dashboard pages' })).toHaveCount(0);
  });
});
