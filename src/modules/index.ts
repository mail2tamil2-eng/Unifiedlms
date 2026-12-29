import type { ModuleContract } from '@/platform/module-contract';
import { e2eFixtureModule } from './__fixtures__/e2e-fixture';
import { aiCoachModule } from './ai-coach';
import { aiCreditsModule } from './ai-credits';
import { authoringModule } from './authoring';
import { competencyAdminModule, competencyLearnerModule, competencyTeamModule } from './competency';
import { dashboardsModule } from './dashboards';
import { ecommerceAdminModule, storeModule } from './ecommerce';
import { mySurveysModule, surveyAdminModule } from './surveys';

/** Migrated modules, in sidebar order. Each is added here when its phase lands. */
const migrated: readonly ModuleContract[] = [dashboardsModule, authoringModule, ecommerceAdminModule, storeModule, surveyAdminModule, mySurveysModule, competencyAdminModule, competencyTeamModule, competencyLearnerModule, aiCoachModule, aiCreditsModule];

/** The test fixture is only included when Playwright starts the dev server (removed from normal builds). */
export const modules: readonly ModuleContract[] =
  import.meta.env.VITE_E2E_FIXTURES === '1' ? [...migrated, e2eFixtureModule] : migrated;
