import { lazy, Suspense } from 'react';
import { Outlet } from 'react-router';
import { GraduationCap, Layers, Users } from 'lucide-react';
import type { ModuleContract } from '@/platform/module-contract';
import { useCompetencyBadges } from './badges';
import { ADMIN_BASE, LEARNER_BASE, TEAM_BASE } from './paths';

/**
 * Competency (source: `mail2tamil2-eng/competency`, D-06; Phase 11, D-30). The source's single page with an
 * Administrator / Manager / Learner view switch becomes modules per role sharing `axle-competency-v1`:
 * Competency Management under /admin/competency for the Org Admin (11a) and Team Skill Progress under
 * /team/competency for the Reporting Manager (11b), My Skills under /competency for the Learner (11c).
 */
const AdminCompetencyPage = lazy(() => import('./pages/AdminCompetencyPage'));
const TeamCompetencyPage = lazy(() => import('./pages/TeamCompetencyPage'));
const LearnerCompetencyPage = lazy(() => import('./pages/LearnerCompetencyPage'));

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

export const competencyTeamModule: ModuleContract = {
  id: 'competency-team',
  title: 'Team Skill Progress',
  basePath: TEAM_BASE,
  roles: ['reporting_manager'],
  routes: [
    {
      element: <ModuleRoot />,
      children: [
        { index: true, element: <TeamCompetencyPage /> },
        { path: 'reportee', element: <TeamCompetencyPage /> },
        { path: 'proofs', element: <TeamCompetencyPage /> },
      ],
    },
  ],
  nav: [{ id: 'team-skill-progress', label: 'Team Skill Progress', path: TEAM_BASE, icon: Users, group: 'Competency' }],
  // The source header's bell told managers how many proofs await review; here it is a sidebar badge.
  useNavBadges: useCompetencyBadges,
};

export const competencyLearnerModule: ModuleContract = {
  id: 'competency-learner',
  title: 'My Skills',
  basePath: LEARNER_BASE,
  roles: ['learner'],
  routes: [
    {
      element: <ModuleRoot />,
      children: [
        { index: true, element: <LearnerCompetencyPage tab="learner" /> },
        { path: 'report', element: <LearnerCompetencyPage tab="learner-report" /> },
      ],
    },
  ],
  nav: [{ id: 'my-skills', label: 'My Skills', path: LEARNER_BASE, icon: GraduationCap, group: 'Learning' }],
};
