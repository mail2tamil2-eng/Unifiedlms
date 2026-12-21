import { lazy, Suspense } from 'react';
import { Outlet } from 'react-router';
import { Layers } from 'lucide-react';
import type { ModuleContract } from '@/platform/module-contract';
import { ADMIN_BASE } from './paths';

/**
 * Competency (source: `mail2tamil2-eng/competency`, D-06; Phase 11, D-30). The source's single page with an
 * Administrator / Manager / Learner view switch becomes modules per role sharing `axle-competency-v1`:
 * Competency Management under /admin/competency for the Org Admin (11a).
 */
const AdminCompetencyPage = lazy(() => import('./pages/AdminCompetencyPage'));

function ModuleRoot() {
  return (
    <Suspense fallback={<p role="status" className="text-sm text-fg-muted">Loading…</p>}>
      <Outlet />
    </Suspense>
  );
}

export const competencyAdminModule: ModuleContract = {
  id: 'competency-admin',
  title: 'Competency Management',
  basePath: ADMIN_BASE,
  roles: ['tenant_admin'],
  routes: [
    {
      element: <ModuleRoot />,
      children: [
        { index: true, element: <AdminCompetencyPage tab="library" /> },
        { path: 'settings', element: <AdminCompetencyPage tab="settings" /> },
        { path: 'role-mapping', element: <AdminCompetencyPage tab="roles" /> },
        { path: 'user-levels', element: <AdminCompetencyPage tab="assignments" /> },
        { path: 'role-progression', element: <AdminCompetencyPage tab="career-progression" /> },
        { path: 'reports', element: <AdminCompetencyPage tab="reports" /> },
      ],
    },
  ],
  nav: [{ id: 'competency-management', label: 'Competency Management', path: ADMIN_BASE, icon: Layers, group: 'Competency' }],
};
