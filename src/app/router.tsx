import { createBrowserRouter, type RouteObject } from 'react-router';
import { modules } from '@/modules';
import { validateModules, type ModuleContract } from '@/platform/module-contract';
import { NotFoundPage, RouteErrorPage } from './ErrorPages';
import { ScaffoldHome } from './ScaffoldHome';

export function buildRoutes(registered: readonly ModuleContract[]): RouteObject[] {
  validateModules(registered);
  return [
    {
      path: '/',
      errorElement: <RouteErrorPage />,
      children: [
        { index: true, element: <ScaffoldHome modules={registered} /> },
        ...registered.map((m) => ({ path: m.basePath, children: m.routes })),
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ];
}

export const router = createBrowserRouter(buildRoutes(modules));
