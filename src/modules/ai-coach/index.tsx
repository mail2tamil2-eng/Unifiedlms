import { lazy, Suspense } from 'react';
import { Navigate, useLocation } from 'react-router';
import { Bot, BookOpen, MessagesSquare } from 'lucide-react';
import { RequireAccess } from '@/platform/auth/guards';
import type { Role as AppRole } from '@/platform/auth/roles';
import { useSession } from '@/platform/auth/session-context';
import type { ModuleContract } from '@/platform/module-contract';
import { PageLoading } from '@/platform/SuspenseOutlet';
import { PAGE_PATH, type CoachPage } from './paths';
import type { Role } from './model';
import './coach.css';

const CoachApp = lazy(() => import('./CoachApp').then((m) => ({ default: m.CoachApp })));

/** Role mapping (MIGRATION_PLAN §4): the source's single "Admin" role ("Unify admin roles") covers Org Admin and Course Creator. */
const ADMIN_ROLES: readonly AppRole[] = ['tenant_admin', 'course_creator'];
const LEARNER_ROLES: readonly AppRole[] = ['learner'];

function coachRole(role: AppRole | null): Role {
  return role && LEARNER_ROLES.includes(role) ? 'Learner' : 'Admin';
}

const PAGE_BY_PATH = Object.fromEntries(Object.entries(PAGE_PATH).map(([page, path]) => [path, page])) as Record<string, CoachPage>;

/** One mounted CoachApp for all AI Coach pages, so its state behaves as in the source when switching pages. */
function CoachRoute() {
  const { role } = useSession();
  const { pathname } = useLocation();
  const page = PAGE_BY_PATH[pathname.replace(/\/$/, '')];
  if (!page) return null;
  return (
    <Suspense fallback={<PageLoading />}>
      <CoachApp role={coachRole(role)} page={page} />
    </Suspense>
  );
}

/** Leaf routes only mark which page CoachRoute (their layout) should show. */
function PageMarker() {
  return null;
}

function CoachIndex() {
  const { role } = useSession();
  return <Navigate to={coachRole(role) === 'Learner' ? PAGE_PATH.courses : PAGE_PATH.sources} replace />;
}

export const aiCoachModule: ModuleContract = {
  id: 'ai-coach',
  title: 'AI Coach',
  basePath: '/ai-coach',
  roles: [...ADMIN_ROLES, ...LEARNER_ROLES],
  routes: [
    { index: true, element: <CoachIndex /> },
    {
      element: <RequireAccess roles={ADMIN_ROLES} />,
      children: [{ element: <CoachRoute />, children: [{ path: 'sources', Component: PageMarker }, { path: 'conversations', Component: PageMarker }] }],
    },
    {
      element: <RequireAccess roles={LEARNER_ROLES} />,
      children: [{ element: <CoachRoute />, children: [{ path: 'courses', Component: PageMarker }] }],
    },
  ],
  nav: [
    { id: 'sources', label: 'AI Coach', path: PAGE_PATH.sources, icon: Bot, group: 'AI Coach', roles: ADMIN_ROLES },
    { id: 'conversations', label: 'Conversation History', path: PAGE_PATH.reports, icon: MessagesSquare, group: 'AI Coach', roles: ADMIN_ROLES },
    { id: 'courses', label: 'Courses with AI Coach', path: PAGE_PATH.courses, icon: BookOpen, group: 'AI Coach', roles: LEARNER_ROLES },
  ],
};
