/** Content Authoring URLs (ARCHITECTURE_PROPOSAL §3.3). The source used /dashboard, /courses, /ai-create-course. */
export const AUTHORING_BASE = '/authoring';
export const authoringPaths = {
  dashboard: AUTHORING_BASE,
  courses: `${AUTHORING_BASE}/courses`,
  newCourse: `${AUTHORING_BASE}/courses/new`,
  aiCourseGenerator: `${AUTHORING_BASE}/ai-course-generator`,
  aiQuizGenerator: `${AUTHORING_BASE}/ai-quiz-generator`,
  edit: (courseId: number) => `${AUTHORING_BASE}/courses/${courseId}/edit`,
  translations: (courseId: number) => `${AUTHORING_BASE}/courses/${courseId}/translations`,
};
