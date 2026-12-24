import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { expect, type Page } from '@playwright/test';

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

/** Runs axe (WCAG 2.2 AA) on the page once entrance animations have finished, and expects no violations. */
export async function expectNoAxeViolations(page: Page) {
  // Entrance fades (e.g. the authoring dashboard) would be measured mid-fade: wait until finite animations end.
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getTiming().iterations === Infinity));
  await page.evaluate(() => document.fonts.ready);
  await page.addScriptTag({ content: axeSource });
  const result = await page.evaluate(async () => {
    // @ts-expect-error injected above
    return window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
  });
  const violations = result.violations.map((v: { id: string; nodes: { target: string[] }[] }) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
  expect(violations).toEqual([]);
}

export type LoginRoleLabel = 'Course Creator' | 'Site Admin';

/** Signs in through the real login form. */
export async function signIn(page: Page, role: LoginRoleLabel, email: string, password: string) {
  await page.getByRole('button', { name: role }).click();
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
}

/** Collects console errors and uncaught exceptions for the page. */
export function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  return { expectNone: () => expect(errors).toEqual([]) };
}

export const ADMIN_SESSION = { id: 'admin-1', email: 'admin@lms.com', name: 'Site Administrator', role: 'site_admin' };
export const CREATOR_SESSION = {
  id: 'creator-1', email: 'creator@acme.com', name: 'John Doe', role: 'course_creator', tenantId: 'tenant-1', tenantName: 'Acme Corporation',
};

/** Starts the tab signed in as the site admin, previewing `role` through the demo "view as" control. */
export async function asDemoRole(page: Page, role: string) {
  await page.addInitScript((r) => {
    if (sessionStorage.getItem('e2e-seeded')) return;
    sessionStorage.setItem('e2e-seeded', '1');
    localStorage.setItem('lms_user', JSON.stringify({ id: 'admin-1', email: 'admin@lms.com', name: 'Site Administrator', role: 'site_admin' }));
    localStorage.setItem('axle.platform.demo-role', JSON.stringify(r));
  }, role);
}

/** Starts the tab with a saved session under the existing `lms_user` key (once, so sign-out sticks). */
export async function withSession(page: Page, user: object) {
  await page.addInitScript((u) => {
    if (sessionStorage.getItem('e2e-seeded')) return;
    sessionStorage.setItem('e2e-seeded', '1');
    localStorage.setItem('lms_user', JSON.stringify(u));
  }, user);
}
