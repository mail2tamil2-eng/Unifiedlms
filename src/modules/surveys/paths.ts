/** Routes (ARCHITECTURE_PROPOSAL §3.3): admin under /admin/surveys, learner under /surveys. */
export const ADMIN_BASE = '/admin/surveys';
export const LEARNER_BASE = '/surveys';

export const surveyPaths = {
  list: ADMIN_BASE,
  templates: `${ADMIN_BASE}?view=templates`,
  create: (templateId?: number) => (templateId ? `${ADMIN_BASE}/new?template=${templateId}` : `${ADMIN_BASE}/new`),
  details: (id: number) => `${ADMIN_BASE}/${id}`,
  edit: (id: number) => `${ADMIN_BASE}/${id}/edit`,
  mySurveys: LEARNER_BASE,
  take: (id: number) => `${LEARNER_BASE}/${id}/take`,
  response: (id: number) => `${LEARNER_BASE}/${id}/response`,
};
