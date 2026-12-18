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

/** Display names. "Org Admin" is the name ai-credit-management uses for tenant_admin. */
export const ROLE_LABELS: Record<Role, string> = {
  site_admin: 'Site Admin',
  tenant_admin: 'Org Admin',
  credit_manager: 'Credit Manager',
  course_creator: 'Course Creator',
  trainer: 'Trainer',
  reporting_manager: 'Reporting Manager',
  learner: 'Learner',
};

export function isRole(value: unknown): value is Role {
  return typeof value === 'string' && (ROLES as readonly string[]).includes(value);
}
