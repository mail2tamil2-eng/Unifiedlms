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
  // Seeding runs once per tab, so pick the role here from the describe block (Org Admin by default).
  const path = test.info().titlePath;
  await asDemoRole(page, path.includes('Reporting Manager') ? 'reporting_manager' : path.includes('Learner') ? 'learner' : 'tenant_admin');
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
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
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

/* 11b: the Reporting Manager screens. */
test.describe('Reporting Manager', () => {
  const PDF = 'data:application/pdf;base64,JVBERi0xLjQKJSVFT0YK';
  const withProof = () => ({
    ...seed,
    workflow: {
      ...workflowSeed,
      proofs: [{ id: 'p1', assignmentId: 'a1', courseId: 'c1', fileName: 'listening.pdf', document: PDF, status: 'Under Review', remarks: '', submitted: new Date().toISOString() }],
    },
  });

  test('a manager updates one skill to a higher level only; the change is saved', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/');
    await page.getByRole('navigation').getByRole('button', { name: /Team Skill Progress/ }).click();
    await expect(page).toHaveURL(/\/team\/competency$/);
    await page.getByRole('button', { name: 'View skills for Ananya R.' }).click();
    await expect(page).toHaveURL(/\/team\/competency\/reportee\?person=/);
    await page.getByRole('button', { name: 'Update level for Active Listening' }).click();
    const dialog = page.getByRole('dialog', { name: 'Update Current Level' });
    const level = dialog.getByLabel('New Current Level');
    await expect(level.locator('option', { hasText: 'Beginner' })).toHaveJSProperty('disabled', true);
    await level.selectOption({ label: 'Advanced' });
    await dialog.getByLabel('Remarks (Optional)').fill('Observed in client calls');
    await dialog.getByRole('button', { name: 'Save Level' }).click();
    await expect(dialog).toHaveCount(0);
    const data = await stored(page);
    expect(data.assignments.find((a: { id: string }) => a.id === 'a1').current).toBe('l2');
    expect(data.assignments.find((a: { id: string }) => a.id === 'a2').current).toBe(seed.assignments[1].current);
    await page.goBack();
    await expect(page).toHaveURL(/\/team\/competency$/);
    errors.expectNone();
  });

  test('the team report exports CSV and XLSX with the same records', async ({ page }) => {
    await page.goto('/team/competency');
    await page.getByRole('button', { name: 'Export' }).click();
    const csvDownload = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export CSV' }).click();
    const csv = readFileSync(await (await csvDownload).path(), 'utf8');
    await page.getByRole('button', { name: 'Export' }).click();
    const xlsxDownload = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export XLSX' }).click();
    const xlsx = await xlsxDownload;
    expect(xlsx.suggestedFilename()).toBe('team-skill-progress-detailed.xlsx');
    const { default: ExcelJS } = await import('exceljs');
    const book = new ExcelJS.Workbook();
    await book.xlsx.readFile(await xlsx.path());
    const sheet = book.getWorksheet('Team Skill Progress')!;
    const csvRows = csv.trim().split(/\r?\n/).length;
    expect(sheet.rowCount).toBe(csvRows);
    expect(String(sheet.getRow(2).getCell(1).value)).toContain('Ananya');
  });

  test('a proof awaiting review shows on the sidebar badge; the manager approves it', async ({ page }) => {
    await page.goto('/team/competency');
    await page.evaluate(([k, d]) => localStorage.setItem(k, JSON.stringify(d)), [STORE, withProof()] as const);
    await page.reload();
    await expect(page.getByRole('navigation').getByRole('button', { name: /Team Skill Progress/ })).toContainText('1');
    await page.getByRole('link', { name: 'Proof Submissions' }).click();
    await expect(page).toHaveURL(/\/team\/competency\/proofs$/);
    await page.getByRole('button', { name: 'Review proof for Ananya R.' }).click();
    await page.getByRole('button', { name: 'Approve Proof' }).first().click();
    await expect.poll(async () => (await stored(page)).workflow.proofs[0].status).toBe('Approved');
    await expect(page.getByRole('navigation').getByRole('button', { name: /Team Skill Progress/ })).not.toContainText('1');
  });

  test('manager screens have no WCAG 2.2 AA violations', async ({ page }) => {
    await page.goto('/team/competency');
    await page.evaluate(([k, d]) => localStorage.setItem(k, JSON.stringify(d)), [STORE, withProof()] as const);
    await page.reload();
    expect(await axeViolations(page), 'overview').toEqual([]);
    await page.getByRole('button', { name: 'View skills for Ananya R.' }).click();
    expect(await axeViolations(page), 'reportee').toEqual([]);
    await page.getByRole('button', { name: 'Update level for Active Listening' }).click();
    expect(await axeViolations(page), 'update level').toEqual([]);
    await page.goto('/team/competency/proofs');
    expect(await axeViolations(page), 'proofs').toEqual([]);
    await page.getByRole('button', { name: 'Review proof for Ananya R.' }).click();
    expect(await axeViolations(page), 'proof review').toEqual([]);
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
});

/* 11c: the Learner screens. */
test.describe('Learner', () => {
  test('My Skills shows the learning plan and the skill progress report, each with its own URL', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/');
    await page.getByRole('navigation').getByRole('button', { name: 'My Skills' }).click();
    await expect(page).toHaveURL(/\/competency$/);
    const tabs = page.getByRole('navigation', { name: 'Competency Sections' });
    await expect(tabs.getByRole('link', { name: 'My Learning' })).toHaveAttribute('aria-current', 'page');
    await expect(page.getByRole('heading', { name: 'Active Listening' })).toBeVisible();
    await page.getByRole('button', { name: /Competency View/ }).click();
    await tabs.getByRole('link', { name: 'Skill Progress Report' }).click();
    await expect(page).toHaveURL(/\/competency\/report$/);
    const report = page.getByRole('region', { name: 'Skill Progress Report' });
    await expect(report).toContainText('Active Listening');
    await page.getByLabel('Search Skill').fill('no such skill');
    await expect(report).not.toContainText('Active Listening');
    errors.expectNone();
  });

  test('a learner submits proof; the manager sees it on the badge and in proof submissions', async ({ page }) => {
    await page.goto('/competency');
    await page.getByRole('button', { name: /Submit Proof/ }).first().click();
    const dialog = page.getByRole('dialog', { name: 'Submit Proof of Completion' });
    await dialog.getByLabel('Certificate or Document').setInputFiles({ name: 'listening.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n%%EOF\n') });
    await dialog.getByRole('button', { name: 'Submit for Review' }).click();
    await expect(dialog).toHaveCount(0);
    await expect.poll(async () => (await stored(page))?.workflow?.proofs?.filter((p: { status: string }) => p.status === 'Under Review').length).toBe(1);

    await page.evaluate(() => localStorage.setItem('axle.platform.demo-role', JSON.stringify('reporting_manager')));
    await page.goto('/team/competency/proofs');
    await expect(page.getByRole('navigation').getByRole('button', { name: /Team Skill Progress/ })).toContainText('1');
    await expect(page.getByRole('button', { name: /^Review proof for/ })).toHaveCount(1);
  });

  test('learner screens have no WCAG 2.2 AA violations', async ({ page }) => {
    await page.goto('/competency');
    await expect(page.getByRole('heading', { name: 'Active Listening' })).toBeVisible();
    expect(await axeViolations(page), 'my learning').toEqual([]);
    await page.getByRole('button', { name: /Submit Proof/ }).first().click();
    expect(await axeViolations(page), 'submit proof').toEqual([]);
    await page.goto('/competency/report');
    expect(await axeViolations(page), 'report').toEqual([]);
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
});
