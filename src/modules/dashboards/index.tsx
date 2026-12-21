import { lazy, Suspense } from 'react';
import { Outlet } from 'react-router';
import { RequireAccess } from '@/platform/auth/guards';
import type { Role } from '@/platform/auth/roles';
import { useSession } from '@/platform/auth/session-context';
import type { ModuleContract } from '@/platform/module-contract';
import { PageTabs } from '@/shell/PageTabs';
import PersonalDashboard from './pages/PersonalDashboard';
import { BASE, tabRoles, tabsFor } from './tabs';

const TrainingAnalytics = lazy(() => import('./pages/TrainingAnalytics'));
const MyTeam = lazy(() => import('./pages/MyTeam'));
const AdminReport = lazy(() => import('./pages/AdminReport'));
const TeamReport = lazy(() => import('./pages/TeamReport'));

/** Roles with a Figma dashboard; it is their Home (D-25). Course Creator and Credit Manager keep the module list. */
const ROLES: readonly Role[] = ['site_admin', 'tenant_admin', 'trainer', 'reporting_manager', 'learner'];

function DashboardLayout() {
  const { role } = useSession();
  const tabs = role ? tabsFor(role) : [];
  return (
    <>
      {tabs.length > 1 && <PageTabs tabs={tabs} label="Dashboard pages" />}
      <Suspense fallback={<p role="status" className="text-sm text-fg-muted">Loading…</p>}>
        <Outlet />
      </Suspense>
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
      children: [
        { index: true, element: <PersonalDashboard /> },
        {
          element: <RequireAccess roles={tabRoles.trainingAnalytics} />,
          children: [{ path: 'training-analytics', element: <TrainingAnalytics /> }],
        },
        {
          element: <RequireAccess roles={tabRoles.myTeam} />,
          children: [{ path: 'my-team', element: <MyTeam /> }],
        },
        {
          element: <RequireAccess roles={tabRoles.report} />,
          children: [{ path: 'report', element: <AdminReport /> }],
        },
      ],
    },
    {
      // The Team Report has no page tabs in the design.
      path: 'my-team/report',
      element: <RequireAccess roles={tabRoles.myTeam} />,
      children: [{ index: true, element: <Suspense fallback={null}><TeamReport /></Suspense> }],
    },
  ],
  nav: [],
};
