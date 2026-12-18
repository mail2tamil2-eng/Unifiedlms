import { expect, type Page } from '@playwright/test';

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
