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
    // The card opens the learner's My Skills page in Competency.
    await page.getByRole('link', { name: 'Open My Skills' }).click();
    await expect(page).toHaveURL('/competency');
    await expect(page.getByRole('complementary', { name: 'Main navigation' }).getByRole('button', { name: 'My Skills' })).toHaveAttribute('aria-current', 'page');
  });

  test('Site Admin lands on the dashboard; Course Creator lands on the authoring dashboard (D-31)', async ({ page, browser }) => {
    await withSession(page, ADMIN_SESSION);
    await page.goto('/');
    await expect(page).toHaveURL('/dashboard');

    const creator = await browser.newPage();
    await withSession(creator, CREATOR_SESSION);
    await creator.goto('/');
    await expect(creator).toHaveURL('/authoring');
    const creatorNav = creator.getByRole('complementary', { name: 'Main navigation' });
    await expect(creatorNav.getByRole('button', { name: 'Home', exact: true })).toHaveAttribute('aria-current', 'page');
    await expect(creatorNav.getByRole('button', { name: 'Dashboard', exact: true })).toHaveCount(0);
    await creatorNav.getByRole('button', { name: 'Course Authoring' }).click();
    await expect(creatorNav.getByRole('button', { name: 'Course Authoring' })).toHaveAttribute('aria-current', 'page');
    await creator.goto('/dashboard');
    await expect(creator).toHaveURL('/authoring');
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

test.describe('Reporting Manager — My Team and Team Report', () => {
  test('My Team shows the Figma widgets, opens the Team Report, and both pages pass axe', async ({ page }) => {
    const errors = trackErrors(page);
    await asDemoRole(page, 'reporting_manager');
    await page.goto('/dashboard');
    const tabs = page.getByRole('navigation', { name: 'Dashboard pages' });
    await expect(tabs.getByRole('link')).toHaveText(['Dashboard', 'My Team']);
    await tabs.getByRole('link', { name: 'My Team' }).click();
    await expect(page).toHaveURL('/dashboard/my-team');
    for (const name of ['Learning Pulse', 'User At Risk', 'User Completion', 'Course Completions', 'Team Learning Hours', 'My Team Top Learners', 'Team Skill Insight']) {
      await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
    }
    await expect(page.getByRole('region', { name: 'Total Team Members' })).toContainText('85');
    await expect(page.getByRole('img', { name: 'User completion: Completed 312, In Progress 187, Yet to Start 94' })).toBeVisible();
    await expect(page.getByRole('list', { name: 'My team top learners' }).getByRole('listitem')).toHaveCount(4);
    await expect(page.getByText('53 Users with a skill gap')).toBeVisible();
    expect(await axeViolations(page)).toEqual([]);

    await page.getByRole('link', { name: 'Open the team report' }).click();
    await expect(page).toHaveURL('/dashboard/my-team/report');
    await expect(page.getByRole('heading', { level: 1, name: 'Team Report' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Dashboard pages' })).toHaveCount(0);
    const table = page.getByRole('table', { name: "Team members' course progress" });
    await expect(table.getByRole('row')).toHaveCount(6);
    await expect(table.getByRole('row', { name: /tonymark Tony Mark HR Manager 62 55 4h 05m Team B/ })).toBeVisible();
    await expect(page.getByRole('img', { name: /Courses by team member\. manotest12: Completed 12, Enrolled, not completed 65/ })).toBeVisible();
    expect(await axeViolations(page)).toEqual([]);

    await page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'My Team' }).click();
    await expect(page).toHaveURL('/dashboard/my-team');
    errors.expectNone();
  });

  test('other roles cannot open My Team or the Team Report', async ({ page }) => {
    await asDemoRole(page, 'trainer');
    for (const path of ['/dashboard/my-team', '/dashboard/my-team/report']) {
      await page.goto(path);
      await expect(page).toHaveURL('/dashboard');
    }
  });
});

test.describe('Admin — Report', () => {
  for (const role of ['site_admin', 'tenant_admin']) {
    test(`${role}: the Report tab shows the Figma widgets with no WCAG 2.2 AA violations`, async ({ page }) => {
      const errors = trackErrors(page);
      if (role === 'site_admin') await withSession(page, ADMIN_SESSION);
      else await asDemoRole(page, role);
      await page.goto('/dashboard');
      const tabs = page.getByRole('navigation', { name: 'Dashboard pages' });
      await expect(tabs.getByRole('link')).toHaveText(['Dashboard', 'Report']);
      await tabs.getByRole('link', { name: 'Report' }).click();
      await expect(page).toHaveURL('/dashboard/report');
      for (const name of [
        'Course Overview', 'Course Completion', 'Enrollment Completions', 'User At Risk', 'Courses At Risk', 'Learning Hours',
        'Platform Activity', 'Trending Courses (Last 7 days)', 'Activity Distribution', 'Upcoming Events', 'Gamification',
      ]) {
        await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
      }
      await expect(page.getByRole('img', { name: 'Enrollment completions. Enrolled 593, Completed 312, In Progress 187, Not Start 94' })).toBeVisible();
      await expect(page.getByRole('img', { name: /Platform activity by day, last 7 days\. Login Count: 1 38/ })).toBeVisible();
      await expect(page.getByRole('img', { name: 'Activity distribution: Sessions 1,248, SCORM Modules 892, Assignments 634' })).toBeVisible();
      await expect(page.getByRole('list', { name: 'Top learners' }).getByRole('listitem')).toHaveCount(3);
      await expect(page.getByText('4,004')).toBeVisible();
      expect(await axeViolations(page)).toEqual([]);
      errors.expectNone();
    });
  }

  test('non-admin roles cannot open the Report', async ({ page }) => {
    await asDemoRole(page, 'reporting_manager');
    await page.goto('/dashboard/report');
    await expect(page).toHaveURL('/dashboard');
  });

  test('report fits 1024 and 768 px without horizontal scrolling', async ({ page }) => {
    await withSession(page, ADMIN_SESSION);
    for (const width of [1024, 768]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/dashboard/report');
      await expect(page.getByRole('heading', { name: 'Gamification' })).toBeVisible();
      expect(await page.locator('#main').evaluate((m) => m.scrollWidth - m.clientWidth)).toBeLessThanOrEqual(0);
    }
  });
});

test('the course count tiles are the same height when a label wraps', async ({ page }) => {
  await withSession(page, ADMIN_SESSION);
  await page.goto('/dashboard');
  const tiles = page.getByRole('list', { name: 'Your courses' }).getByRole('listitem');
  await expect(tiles).toHaveCount(3);
  const heights = await tiles.evaluateAll((items) => items.map((li) => Math.round(li.firstElementChild!.getBoundingClientRect().height)));
  expect(new Set(heights).size).toBe(1);
});
