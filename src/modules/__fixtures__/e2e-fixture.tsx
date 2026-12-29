import { FlaskConical } from 'lucide-react';
import type { ModuleContract } from '@/platform/module-contract';

/**
 * Test-only module, registered when VITE_E2E_FIXTURES=1 (Playwright's dev server) so the shell's
 * role guard and navigation can be tested before real modules land. Never part of a normal build.
 */
export const e2eFixtureModule: ModuleContract = {
  id: 'e2e-fixture',
  title: 'Guard fixture',
  basePath: '/e2e-fixture',
  roles: ['site_admin'],
  routes: [
    { index: true, element: <h1 className="text-[20px] font-bold">Site admin only</h1> },
    // Exercises the shell's workspace mode (D-21).
    { path: 'workspace', handle: { workspace: true }, element: <h1 className="text-[20px] font-bold">Workspace fixture</h1> },
  ],
  nav: [{ id: 'home', label: 'Guard fixture', path: '/e2e-fixture', icon: FlaskConical, group: 'Test' }],
};
