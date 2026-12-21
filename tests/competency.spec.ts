import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { expect, test, type Page } from '@playwright/test';
import { seed } from '../src/modules/competency/source/model.ts';
import { workflowSeed } from '../src/modules/competency/source/workflowModel.ts';
import { asDemoRole, trackErrors } from './helpers.ts';

/* Competency (source: mail2tamil2-eng/competency; Phase 11, D-30). 11a: the Org Admin screens. */

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const STORE = 'axle-competency-v1';

async function axeViolations(page: Page) {
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
  await page.waitForTimeout(500);
  await page.addScriptTag({ content: axeSource });
  const result = await page.evaluate(async () => {
    // @ts-expect-error injected above
    return window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
  });
  return result.violations.map((v: { id: string; nodes: { target: string[] }[] }) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

const stored = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), STORE);

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await asDemoRole(page, 'tenant_admin');
});

test('Org Admin opens Competency Management; each tab has its own URL', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/');
  await page.getByRole('navigation').getByRole('button', { name: 'Competency Management' }).click();
  await expect(page).toHaveURL(/\/admin\/competency$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Competency Management' })).toBeVisible();
  const tabs = page.getByRole('navigation', { name: 'Competency Sections' });
  await expect(tabs.getByRole('link', { name: 'Competency Framework' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('row', { name: /Communication/ })).toBeVisible();

  for (const [name, path, text] of [
    ['Library Settings', 'settings', /Categor/],
    ['Role Mapping', 'role-mapping', 'Create Assignment'],
    ['User Level Update', 'user-levels', 'Assignments & Progress'],
    ['Role Progression', 'role-progression', /Career Path/i],
    ['Reports', 'reports', 'Skill Progress Reports'],
  ] as const) {
    await tabs.getByRole('link', { name }).click();
    await expect(page).toHaveURL(new RegExp(`/admin/competency/${path}$`));
    await expect(page.getByText(text).first()).toBeVisible();
  }
  await page.reload();
  await expect(tabs.getByRole('link', { name: 'Reports' })).toHaveAttribute('aria-current', 'page');
  await page.goBack();
  await expect(page).toHaveURL(/role-progression$/);
  errors.expectNone();
});

test('role mapping assigns a skill to a learner picked from 1,005 employees, saved in the browser', async ({ page }) => {
  // The demo data has 30 employees; earlier source versions were checked with 1,005, so add 975 more.
  await page.goto('/admin/competency/role-mapping');
  await page.evaluate(([k, d]) => {
    const extra = Array.from({ length: 975 }, (_, i) => ({
      id: `EMP${String(i + 2000)}`, name: `Test Person ${i}`, email: `person${i}@example.com`,
      department: ['Sales', 'Support', 'Finance'][i % 3], role: 'Executive', location: '', cohort: 'Cohort A',
    }));
    localStorage.setItem(k, JSON.stringify({ ...d, workflow: { ...d.workflow, employees: [...d.workflow.employees, ...extra] } }));
  }, [STORE, { ...seed, workflow: workflowSeed }] as const);
  await page.reload();
  await page.getByRole('button', { name: 'Create Assignment' }).click();
  await page.getByLabel('Assignment Name').fill('Listening for Sales');
  await page.getByRole('button', { name: /Communication/ }).first().click();
  await page.getByRole('checkbox', { name: 'Active Listening' }).check();
  await page.getByLabel('Expected level for Active Listening').selectOption({ label: 'Advanced' });
  await page.getByLabel('Enrolment Method').selectOption('Manual');

  await expect(page.getByRole('region', { name: 'Manual Learner Selection' })).toContainText('1005');
  const started = Date.now();
  await page.getByLabel('Search Learners').fill('Ananya');
  const pick = page.getByRole('checkbox', { name: /^Select Ananya/ }).first();
  await pick.check();
  expect(Date.now() - started).toBeLessThan(3000); // the source was tested with 1,005 employees
  await page.getByRole('button', { name: 'Save & Assign' }).click();
  await expect(page.getByRole('row', { name: /Listening for Sales/ })).toBeVisible();
  const data = await stored(page);
  expect(data.workflow.plans.some((p: { name: string }) => p.name === 'Listening for Sales')).toBe(true);
  expect(data.workflow.employees.length).toBeGreaterThanOrEqual(1005);
});

test('Reset Demo Data asks first, then restores the demo records', async ({ page }) => {
  await page.goto('/admin/competency');
  await page.evaluate(([k, d]) => localStorage.setItem(k, JSON.stringify(d)), [STORE, { ...seed, competencies: [], workflow: workflowSeed }] as const);
  await page.reload();
  await expect(page.getByRole('row', { name: /Communication/ })).toHaveCount(0);
  await page.goto('/admin/competency');
  await page.getByRole('button', { name: 'Reset Demo Data' }).click();
  const dialog = page.getByRole('dialog', { name: 'Reset demo data?' });
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(dialog).toHaveCount(0);
  await page.getByRole('button', { name: 'Reset Demo Data' }).click();
  await page.getByRole('dialog', { name: 'Reset demo data?' }).getByRole('button', { name: 'Yes, Reset' }).click();
  await expect(page.getByText('Demo data restored')).toBeVisible();
  await expect(page.getByRole('row', { name: /Communication/ })).toBeVisible();
});

test('admin tabs and their main dialogs have no WCAG 2.2 AA violations', async ({ page }) => {
  test.setTimeout(90_000);
  for (const path of ['', '/settings', '/role-mapping', '/user-levels', '/role-progression', '/reports']) {
    await page.goto(`/admin/competency${path}`);
    await expect(page.getByRole('heading', { level: 1, name: 'Competency Management' })).toBeVisible();
    expect(await axeViolations(page), path || '/').toEqual([]);
  }
  await page.goto('/admin/competency');
  await page.getByRole('button', { name: 'Create Competency' }).click();
  expect(await axeViolations(page), 'create competency').toEqual([]);
  await page.goto('/admin/competency');
  await page.getByRole('button', { name: 'Bulk Upload' }).click();
  expect(await axeViolations(page), 'bulk upload').toEqual([]);
  await page.goto('/admin/competency/role-mapping');
  await page.getByRole('button', { name: 'Create Assignment' }).click();
  await page.getByLabel('Enrolment Method').selectOption('Manual');
  expect(await axeViolations(page), 'create assignment').toEqual([]);
  await page.goto('/admin/competency/user-levels');
  await page.locator('table tbody tr').first().getByRole('button').first().click();
  expect(await axeViolations(page), 'user level expanded').toEqual([]);
});

test('the competency styles do not leak into other modules', async ({ page }) => {
  const sample = () =>
    page.evaluate(() => {
      const h1 = document.querySelector('main h1');
      const btn = document.querySelector('main button');
      const s = (e: Element | null) => (e ? getComputedStyle(e) : null);
      return {
        body: [getComputedStyle(document.body).fontFamily, getComputedStyle(document.body).fontSize],
        h1: [s(h1)?.fontSize, s(h1)?.fontWeight, s(h1)?.color],
        button: [s(btn)?.fontSize, s(btn)?.backgroundColor, s(btn)?.borderRadius],
      };
    });
  for (const path of ['/admin/surveys', '/admin/commerce']) {
    await page.goto(path);
    await expect(page.locator('main h1')).toBeVisible();
    const before = await sample();
    // Open Competency (its CSS loads) and come back without a page load.
    await page.getByRole('navigation').getByRole('button', { name: 'Competency Management' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Competency Management' })).toBeVisible();
    await page.goBack();
    await expect(page.locator('main h1')).toBeVisible();
    expect(await sample(), path).toEqual(before);
  }
});
