import { lazy, Suspense, useCallback, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { useParams, useSearchParams } from 'react-router';
import { BookOpen, Brain, Sparkles } from 'lucide-react';
import type { ModuleContract, ShellRouteHandle } from '@/platform/module-contract';
import { SuspenseOutlet } from '@/platform/SuspenseOutlet';
import { LicenseInfo } from './components/LicenseInfo';
import { CourseProvider, useCourseContext } from './context/CourseContext';
import { AUTHORING_BASE, authoringPaths } from './paths';
import './components/CoursePresentation.css';

const workspace: ShellRouteHandle = { workspace: true };

// Every page loads on first use: the editor and the translation workspace are most of the module's code
// (bundle size, F-07), and since Phase 12 the dashboard and course list are split out of the main bundle too.
const Dashboard = lazy(() => import('./pages/Dashboard').then((m) => ({ default: m.Dashboard })));
const CoursesPage = lazy(() => import('./pages/CoursesPage').then((m) => ({ default: m.CoursesPage })));
const CreateCourseModal = lazy(() => import('./components/CreateCourseModal').then((m) => ({ default: m.CreateCourseModal })));
const AICreateCoursePage = lazy(() => import('./pages/AICreateCoursePage').then((m) => ({ default: m.AICreateCoursePage })));
const TranslationsPage = lazy(() => import('./pages/TranslationsPage'));
const UploadCoursePage = lazy(() => import('./pages/UploadCoursePage').then((m) => ({ default: m.UploadCoursePage })));
const AICoursePage = lazy(() => import('./pages/AICoursePage').then((m) => ({ default: m.AICoursePage })));
const AIQuizGeneratorPage = lazy(() => import('./pages/AIQuizGeneratorPage').then((m) => ({ default: m.AIQuizGeneratorPage })));

/** "Create New Course" after publishing starts over by remounting the page (the source reloaded the browser). */
function AICourseGeneratorRoute() {
  const [run, setRun] = useState(0);
  return <AICoursePage key={run} onRestart={() => setRun((n) => n + 1)} />;
}

/** One editor instance per course, so switching courses starts from that course's saved draft. Courses made with
 *  PPT/PDF to SCORM reopen that page (D-29). */
function EditCoursePage() {
  const { courseId } = useParams();
  const course = useCourseContext().getCourse(Number(courseId));
  if (course?.origin === 'upload') return <UploadCoursePage key={courseId} courseId={course.id} initialType="ppt-pdf" />;
  return <AICreateCoursePage key={courseId} />;
}

function NewUploadCoursePage() {
  const [params] = useSearchParams();
  const type = params.get('type') === 'multi-format' ? 'multi-format' : 'ppt-pdf';
  return <UploadCoursePage key={type} initialType={type} />;
}

/** Replaces the source Layout: the "create course" modal and the outlet context pages read. The course store is the
 *  module's Provider (Phase 10b), so the header's License Info can read it too. */
function AuthoringLayout() {
  const [createOpen, setCreateOpen] = useState(false);
  // The modal's code loads the first time it opens; it then stays mounted so its closing animation still plays.
  const [createLoaded, setCreateLoaded] = useState(false);
  const closeCreate = useCallback(() => setCreateOpen(false), []);
  const openCreate = useCallback(() => {
    setCreateLoaded(true);
    setCreateOpen(true);
  }, []);
  return (
    // reducedMotion="user": entrance animations drop their movement when the OS asks for less motion.
    <MotionConfig reducedMotion="user">
      <SuspenseOutlet context={{ onCreateCourse: openCreate }} fallbackClassName="p-8" />
      {createLoaded && (
        <Suspense fallback={null}>
          <CreateCourseModal isOpen={createOpen} onClose={closeCreate} />
        </Suspense>
      )}
    </MotionConfig>
  );
}

export const authoringModule: ModuleContract = {
  id: 'authoring',
  title: 'Content Authoring',
  basePath: AUTHORING_BASE,
  roles: ['course_creator'],
  Provider: CourseProvider,
  HeaderAction: LicenseInfo,
  // The authoring dashboard is the Course Creator's Home (Phase 12, D-31), so it has no nav entry of its own.
  homeFor: ['course_creator'],
  routes: [
    {
      element: <AuthoringLayout />,
      children: [
        { index: true, element: <Dashboard /> },
        { path: 'courses', element: <CoursesPage /> },
        { path: 'courses/new', handle: workspace, element: <AICreateCoursePage key="new" /> },
        { path: 'courses/new/upload', element: <NewUploadCoursePage /> },
        { path: 'courses/:courseId/edit', handle: workspace, element: <EditCoursePage /> },
        { path: 'courses/:courseId/translations', element: <TranslationsPage /> },
        { path: 'ai-course-generator', element: <AICourseGeneratorRoute /> },
        { path: 'ai-quiz-generator', element: <AIQuizGeneratorPage /> },
      ],
    },
  ],
  nav: [
    { id: 'courses', label: 'Course Authoring', path: authoringPaths.courses, icon: BookOpen, group: 'Content Authoring' },
    { id: 'ai-quiz', label: 'AI Quiz Generator', path: authoringPaths.aiQuizGenerator, icon: Brain, group: 'Content Authoring' },
    { id: 'ai-course', label: 'AI Course Generator', path: authoringPaths.aiCourseGenerator, icon: Sparkles, group: 'Content Authoring' },
  ],
};
