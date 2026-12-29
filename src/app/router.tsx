import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';
import { modules } from '@/modules';
import { RequireAccess } from '@/platform/auth/guards';
import { SIGN_IN_REQUIRED } from '@/platform/auth/sign-in-mode';
import { validateModules, type ModuleContract } from '@/platform/module-contract';
import { AppShell } from '@/shell/AppShell';
import { HomePage } from '@/shell/HomePage';
import { LoginPage } from '@/shell/LoginPage';
import { ModuleProviders } from '@/shell/ModuleProviders';
import { PageLoading } from '@/platform/SuspenseOutlet';
import { NotFoundPage, RouteErrorPage } from './ErrorPages';

const ProfilePage = lazy(() => import('@/shell/ProfilePage').then((m) => ({ default: m.ProfilePage })));

/**
 * /login is public (when sign-in is off, D-32, it forwards to Home). Everything else needs a session and renders inside the AppShell;
 * each module's routes are guarded by the roles in its contract.
 */
export function buildRoutes(registered: readonly ModuleContract[]): RouteObject[] {
  validateModules(registered);
  return [
    { path: '/login', element: SIGN_IN_REQUIRED ? <LoginPage /> : <Navigate to="/" replace />, errorElement: <RouteErrorPage /> },
    {
      path: '/',
      element: <RequireAccess />,
      errorElement: <RouteErrorPage />,
      children: [
        {
          element: (
            <ModuleProviders modules={registered}>
              <AppShell modules={registered} />
            </ModuleProviders>
          ),
          children: [
            {
              // Errors inside a page render within the shell, so navigation stays available.
              errorElement: <RouteErrorPage />,
              children: [
                { index: true, element: <HomePage modules={registered} /> },
                { path: 'profile', element: <Suspense fallback={<PageLoading />}><ProfilePage /></Suspense> }, // every role, from the user menu (Phase 10c)
                ...registered.map((m) => ({ path: m.basePath, element: <RequireAccess roles={m.roles} />, children: m.routes })),
                { path: '*', element: <NotFoundPage /> },
              ],
            },
          ],
        },
      ],
    },
  ];
}

export const router = createBrowserRouter(buildRoutes(modules));
