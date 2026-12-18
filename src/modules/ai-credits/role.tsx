import { createContext, useContext } from 'react';
import type { Role as AppPlatformRole } from '@/platform/auth/roles';

/**
 * The source app's own roles and labels (src/app/context/RoleContext.tsx in ai-credit-management).
 * Pages keep calling `useRole()`; the value now comes from the platform session (see index.tsx)
 * instead of the source's header role switcher.
 */
export type AppRole = 'site-admin' | 'credit-manager' | 'org-admin';

// Demo organization associated with the Org Admin role (source mock data, unchanged).
export const ORG_ADMIN_TENANT_ID = 't4';

export const ROLE_LABELS: Record<AppRole, string> = {
  'site-admin': 'Site Admin',
  'credit-manager': 'Credit Manager',
  'org-admin': 'Org Admin',
};

/** Platform role → source role. Roles not listed cannot open the module. */
export const CREDIT_ROLE: Partial<Record<AppPlatformRole, AppRole>> = {
  site_admin: 'site-admin',
  credit_manager: 'credit-manager',
  tenant_admin: 'org-admin',
};

interface RoleContextValue {
  role: AppRole;
}

export const RoleContext = createContext<RoleContextValue>({ role: 'site-admin' });

export function useRole() {
  return useContext(RoleContext);
}
