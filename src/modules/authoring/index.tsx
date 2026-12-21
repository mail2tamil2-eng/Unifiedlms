import { lazy, Suspense, useCallback, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Outlet, useParams } from 'react-router';
import { BookOpen, Brain, LayoutDashboard, Sparkles } from 'lucide-react';
import type { ModuleContract } from '@/platform/module-contract';
import type { ShellRouteHandle } from '@/shell/AppShell';
import { CreateCourseModal } from './components/CreateCourseModal';
import { CourseProvider } from './context/CourseContext';
import { Dashboard } from './pages/Dashboard';
import { CoursesPage } from './pages/CoursesPage';
import { AUTHORING_BASE, authoringPaths } from './paths';
import './components/CoursePresentation.css';

const workspace: ShellRouteHandle = { workspace: true };

// The editor and the translation workspace are most of the module's code: load them on first use
// so the dashboard and course list do not pay for them (bundle size, F-07).
const AICreateCoursePage = lazy(() => import('./pages/AICreateCoursePage').then((m) => ({ default: m.AICreateCoursePage })));
const TranslationsPage = lazy(() => import('./pages/TranslationsPage'));
const AICoursePage = lazy(() => import('./pages/AICoursePage').then((m) => ({ default: m.AICoursePage })));
const AIQuizGeneratorPage = lazy(() => import('./pages/AIQuizGeneratorPage').then((m) => ({ default: m.AIQuizGeneratorPage })));

/** "Create New Course" after publishing starts over by remounting the page (the source reloaded the browser). */
function AICourseGeneratorRoute() {
  const [run, setRun] = useState(0);
  return <AICoursePage key={run} onRestart={() => setRun((n) => n + 1)} />;
}

/** One editor instance per course, so switching courses starts from that course's saved draft. */
function EditCoursePage() {
  const { courseId } = useParams();
  return <AICreateCoursePage key={courseId} />;
}

/** Replaces the source Layout: the course store, the "create course" modal and the outlet context pages read. */
function AuthoringLayout() {
  const [createOpen, setCreateOpen] = useState(false);
  const closeCreate = useCallback(() => setCreateOpen(false), []);
  return (
    // reducedMotion="user": entrance animations drop their movement when the OS asks for less motion.
    <MotionConfig reducedMotion="user">
      <CourseProvider>
        <Suspense fallback={<p role="status" className="p-8 text-sm text-fg-muted">Loading…</p>}>
          <Outlet context={{ onCreateCourse: () => setCreateOpen(true) }} />
        </Suspense>
        <CreateCourseModal isOpen={createOpen} onClose={closeCreate} />
      </CourseProvider>
    </MotionConfig>
  );
}

export const authoringModule: ModuleContract = {
  id: 'authoring',
  title: 'Content Authoring',
  basePath: AUTHORING_BASE,
  roles: ['course_creator'],
  routes: [
    {
      element: <AuthoringLayout />,
      children: [
        { index: true, element: <Dashboard /> },
        { path: 'courses', element: <CoursesPage /> },
        { path: 'courses/new', handle: workspace, element: <AICreateCoursePage key="new" /> },
        { path: 'courses/:courseId/edit', handle: workspace, element: <EditCoursePage /> },
        { path: 'courses/:courseId/translations', element: <TranslationsPage /> },
        { path: 'ai-course-generator', element: <AICourseGeneratorRoute /> },
        { path: 'ai-quiz-generator', element: <AIQuizGeneratorPage /> },
      ],
    },
  ],
  nav: [
    { id: 'dashboard', label: 'Dashboard', path: authoringPaths.dashboard, icon: LayoutDashboard, group: 'Content Authoring' },
    { id: 'courses', label: 'Course Authoring', path: authoringPaths.courses, icon: BookOpen, group: 'Content Authoring' },
    { id: 'ai-quiz', label: 'AI Quiz Generator', path: authoringPaths.aiQuizGenerator, icon: Brain, group: 'Content Authoring' },
    { id: 'ai-course', label: 'AI Course Generator', path: authoringPaths.aiCourseGenerator, icon: Sparkles, group: 'Content Authoring' },
  ],
};
