import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { MotionGlobalConfig } from 'motion/react';
import { createMemoryRouter, Outlet, RouterProvider } from 'react-router';
import { SessionContext, type Session } from '@/platform/auth/session-context';
import { MOCK_ACCOUNTS } from '@/platform/auth/mock-users';
import { CourseProvider } from './context/CourseContext';
import { Dashboard } from './pages/Dashboard';
import { CoursesPage } from './pages/CoursesPage';
import TranslationsPage from './pages/TranslationsPage';
import { CreateCourseModal } from './components/CreateCourseModal';
import CoursePresentation from './components/CoursePresentation';
import './components/CoursePresentation.css';

const creator = MOCK_ACCOUNTS.find((a) => a.user.role === 'course_creator')!.user;
const session: Session = {
  user: creator, role: 'course_creator', demoRole: null, tenant: null,
  login: async () => true, logout: () => {}, setDemoRole: () => {},
};

/** Pages without the app shell, inside the same course store and outlet context the module layout provides. */
function InModule({ path, url = path, children }: { path: string; url?: string; children: ReactNode }) {
  const router = createMemoryRouter(
    [{ element: <CourseProvider><Outlet context={{ onCreateCourse: () => {} }} /></CourseProvider>, children: [{ path, element: <div className="p-8">{children}</div> }] }],
    { initialEntries: [url] },
  );
  return (
    <SessionContext.Provider value={session}>
      <RouterProvider router={router} />
    </SessionContext.Provider>
  );
}

const meta: Meta = {
  title: 'Modules/Content Authoring',
  parameters: { layout: 'fullscreen' },
  // Show the settled screens: the pages' entrance animations run in JavaScript, so the a11y run's
  // CSS override cannot stop them and axe would measure contrast mid-fade.
  decorators: [(Story) => { MotionGlobalConfig.skipAnimations = true; return <Story />; }],
};
export default meta;
type Story = StoryObj;

export const DashboardPage: Story = { name: 'Dashboard', render: () => <InModule path="/authoring"><Dashboard /></InModule> };
export const MyCourses: Story = { render: () => <InModule path="/authoring/courses"><CoursesPage /></InModule> };
export const Translations: Story = {
  render: () => <InModule path="/authoring/courses/:courseId/translations" url="/authoring/courses/1/translations"><TranslationsPage /></InModule>,
};
export const CreateCourse: Story = {
  name: 'Create course dialog',
  render: () => <InModule path="/authoring"><CreateCourseModal isOpen onClose={() => {}} /></InModule>,
};
export const Slide: Story = {
  render: () => (
    <div className="max-w-4xl p-8">
      <CoursePresentation
        courseTitle="Business communication"
        sectionTitle="Introduction"
        index={0}
        total={8}
        topic={{ id: 't1', title: 'Course Overview', slideType: 'title-bullets', content: 'Welcome', bullets: ['Write for your reader', 'Lead with the outcome'] }}
        settings={{ template: 'vivid-blue', primary: '#1565F0', accent: '#F97316', background: '#FFFFFF', font: 'Inter', buttonStyle: 'rounded', layout: 'single' }}
      />
    </div>
  ),
};
