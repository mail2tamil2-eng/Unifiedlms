import { Outlet } from 'react-router';
import type { Role } from '@/platform/auth/roles';
import { useSession } from '@/platform/auth/session-context';
import type { ModuleContract } from '@/platform/module-contract';
import { PageTabs } from '@/shell/PageTabs';
import PersonalDashboard from './pages/PersonalDashboard';
import { BASE, tabsFor } from './tabs';

/** Roles with a Figma dashboard; it is their Home (D-25). Course Creator and Credit Manager keep the module list. */
const ROLES: readonly Role[] = ['site_admin', 'tenant_admin', 'trainer', 'reporting_manager', 'learner'];

function DashboardLayout() {
  const { role } = useSession();
  const tabs = role ? tabsFor(role) : [];
  return (
    <>
      {tabs.length > 1 && <PageTabs tabs={tabs} label="Dashboard pages" />}
      <Outlet />
    </>
  );
}

export const dashboardsModule: ModuleContract = {
  id: 'dashboards',
  title: 'Dashboard',
  basePath: BASE,
  roles: ROLES,
  homeFor: ROLES,
  routes: [
    {
      element: <DashboardLayout />,
      children: [{ index: true, element: <PersonalDashboard /> }],
    },
  ],
  nav: [],
};
