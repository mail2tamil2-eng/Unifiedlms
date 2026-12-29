import { lazy } from 'react';
import { Navigate, useLocation } from 'react-router';
import { BookOpen, CreditCard } from 'lucide-react';
import type { Role as AppPlatformRole } from '@/platform/auth/roles';
import { useSession } from '@/platform/auth/session-context';
import type { ModuleContract } from '@/platform/module-contract';
import { SuspenseOutlet } from '@/platform/SuspenseOutlet';
import { CREDIT_ROLE, RoleContext } from './role';

const TenantCreditPage = lazy(() => import('./pages/TenantCreditPage'));
const PlanManagementPage = lazy(() => import('./pages/PlanManagementPage'));
const CreditMonitoringPage = lazy(() => import('./pages/CreditMonitoringPage'));

const BASE = '/ai-credits';
const ROLES = Object.keys(CREDIT_ROLE) as AppPlatformRole[];

/**
 * Replaces the source's RoleProvider + AICreditLayout: the role comes from the session (the demo
 * "view as role" control replaces the header role switcher), and, as in the source, Credit Managers
 * and Org Admins are kept on Credit Management when they open another AI Credits URL.
 */
function CreditLayout() {
  const { role: platformRole } = useSession();
  const { pathname } = useLocation();
  const role = (platformRole && CREDIT_ROLE[platformRole]) ?? 'site-admin';
  if (role !== 'site-admin' && pathname.replace(/\/$/, '') !== BASE) return <Navigate to={BASE} replace />;
  return (
    <RoleContext.Provider value={{ role }}>
      <SuspenseOutlet />
    </RoleContext.Provider>
  );
}

export const aiCreditsModule: ModuleContract = {
  id: 'ai-credits',
  title: 'AI Credits',
  basePath: BASE,
  roles: ROLES,
  // Credit Management is the Credit Manager's Home (Phase 12, D-31).
  homeFor: ['credit_manager'],
  routes: [
    {
      element: <CreditLayout />,
      children: [
        { index: true, element: <TenantCreditPage /> },
        { path: 'plans', element: <PlanManagementPage /> },
        // Not in the source navigation either; reachable by URL for Site Admin.
        { path: 'monitoring', element: <CreditMonitoringPage /> },
      ],
    },
  ],
  nav: [
    { id: 'plans', label: 'Plan Management', path: `${BASE}/plans`, icon: BookOpen, group: 'AI Credits', roles: ['site_admin'] },
    { id: 'credits', label: 'Credit Management', path: BASE, icon: CreditCard, group: 'AI Credits', roles: ['site_admin'] },
    { id: 'org-credits', label: 'Credit Usage', path: BASE, icon: CreditCard, group: 'AI Credits', roles: ['tenant_admin'] },
  ],
};
