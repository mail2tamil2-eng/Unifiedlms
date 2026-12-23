import type { PageTab } from '@/platform/PageTabs';
import type { Role } from '@/platform/auth/roles';

export const BASE = '/dashboard';

export const dashboardPaths = {
  home: BASE,
  trainingAnalytics: `${BASE}/training-analytics`,
  report: `${BASE}/report`,
  myTeam: `${BASE}/my-team`,
  teamReport: `${BASE}/my-team/report`,
  /** Competency's My Skills page (Phase 11). Modules don't import each other, so the URL is repeated here. */
  mySkills: '/competency',
} as const;

/** Roles that may open each extra tab. */
export const tabRoles = {
  trainingAnalytics: ['trainer'],
  myTeam: ['reporting_manager'],
  report: ['site_admin', 'tenant_admin'],
} as const satisfies Record<string, readonly Role[]>;

/**
 * Page tabs per role, as in the Figma frames. "My Courses" is left out until the learner course
 * pages are migrated (Phase 10, D-25). A role with only one tab shows no tab row.
 */
export function tabsFor(role: Role): PageTab[] {
  const tabs: PageTab[] = [{ label: 'Dashboard', to: BASE, end: true }];
  if ((tabRoles.report as readonly Role[]).includes(role)) tabs.push({ label: 'Report', to: dashboardPaths.report });
  if ((tabRoles.trainingAnalytics as readonly Role[]).includes(role)) tabs.push({ label: 'Training Analytics', to: dashboardPaths.trainingAnalytics });
  if ((tabRoles.myTeam as readonly Role[]).includes(role)) tabs.push({ label: 'My Team', to: dashboardPaths.myTeam, end: true });
  return tabs;
}
