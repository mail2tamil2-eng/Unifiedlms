/**
 * Unified role model (MIGRATION_PLAN.md §4). Mock only: roles drive navigation
 * and demo previews, never security. Each migrated module maps its own role
 * names onto this list.
 */
export const ROLES = [
  'site_admin',
  'tenant_admin',
  'credit_manager',
  'course_creator',
  'trainer',
  'reporting_manager',
  'learner',
] as const;

export type Role = (typeof ROLES)[number];
