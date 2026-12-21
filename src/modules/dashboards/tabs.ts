import type { PageTab } from '@/shell/PageTabs';
import type { Role } from '@/platform/auth/roles';

export const BASE = '/dashboard';

export const dashboardPaths = {
  home: BASE,
} as const;

/**
 * Page tabs per role, as in the Figma frames. "My Courses" is left out until the learner course
 * pages are migrated (Phase 10, D-25). A role with only one tab shows no tab row.
 */
export function tabsFor(_role: Role): PageTab[] {
  const tabs: PageTab[] = [{ label: 'Dashboard', to: BASE, end: true }];
  return tabs;
}
