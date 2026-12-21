import { lazy, Suspense } from 'react';
import { Outlet } from 'react-router';
import { ClipboardList } from 'lucide-react';
import type { ModuleContract } from '@/platform/module-contract';
import { SurveyProvider } from './domain/store';
import { LEARNER_BASE } from './paths';

/**
 * Surveys (sources: admin.zip Survey Admin, SURVEY.zip Survey User). Two modules share one store,
 * `axle-surveys-v1` (D-28), as E-Commerce does (D-17): the learner's My Surveys under /surveys.
 */
const MySurveysPage = lazy(() => import('./pages/learner/MySurveysPage'));
const TakeSurveyPage = lazy(() => import('./pages/learner/TakeSurveyPage'));
const SurveyResponsePage = lazy(() => import('./pages/learner/SurveyResponsePage'));

function ModuleRoot() {
  return (
    <Suspense fallback={<p role="status" className="text-sm text-fg-muted">Loading…</p>}>
      <Outlet />
    </Suspense>
  );
}

export const mySurveysModule: ModuleContract = {
  id: 'my-surveys',
  title: 'My Surveys',
  basePath: LEARNER_BASE,
  roles: ['learner'],
  Provider: SurveyProvider,
  routes: [
    {
      element: <ModuleRoot />,
      children: [
        { index: true, element: <MySurveysPage /> },
        { path: ':id/take', element: <TakeSurveyPage /> },
        { path: ':id/response', element: <SurveyResponsePage /> },
      ],
    },
  ],
  nav: [{ id: 'my-surveys', label: 'My Surveys', path: LEARNER_BASE, icon: ClipboardList, group: 'Learning' }],
};
