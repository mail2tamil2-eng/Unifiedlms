/** Competency (Phase 11, D-30): admin screens for the Org Admin, team screens for the Reporting Manager, learner screens. */
export const ADMIN_BASE = '/admin/competency';
export const TEAM_BASE = '/team/competency';
export const LEARNER_BASE = '/competency';

/** Admin tabs: the source kept these in component state; each now has its own URL. */
export const adminTabs = {
  settings: `${ADMIN_BASE}/settings`,
  library: ADMIN_BASE,
  roles: `${ADMIN_BASE}/role-mapping`,
  assignments: `${ADMIN_BASE}/user-levels`,
  'career-progression': `${ADMIN_BASE}/role-progression`,
  reports: `${ADMIN_BASE}/reports`,
} as const;

export const teamPaths = {
  overview: TEAM_BASE,
  reportee: (person: string) => `${TEAM_BASE}/reportee?person=${encodeURIComponent(person)}`,
  proofs: `${TEAM_BASE}/proofs`,
} as const;

export const learnerPaths = { learning: LEARNER_BASE, report: `${LEARNER_BASE}/report` } as const;
