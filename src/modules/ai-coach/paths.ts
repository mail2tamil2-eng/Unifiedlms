/** AI Coach pages, each a route under /ai-coach (the source switched them with component state), and their URLs. Kept apart from CoachApp so the module's routes can load CoachApp lazily (Phase 12). */
export type CoachPage = 'sources' | 'reports' | 'courses';
export const PAGE_PATH: Record<CoachPage, string> = { sources: '/ai-coach/sources', reports: '/ai-coach/conversations', courses: '/ai-coach/courses' };
