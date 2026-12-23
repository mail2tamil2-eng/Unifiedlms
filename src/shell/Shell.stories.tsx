import type { Meta, StoryObj } from '@storybook/react-vite';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { Eye } from 'lucide-react';
import { SessionContext, type Session } from '@/platform/auth/session-context.ts';
import { NotFoundPage } from '@/app/ErrorPages';
import { DemoRoleBanner } from './DemoRoleBanner';
import { LoginPage } from './LoginPage';
import { PageTabs } from '@/platform/PageTabs';

const signedOut: Session = {
  user: null, role: null, demoRole: null, tenant: null,
  login: async () => false, logout: () => {}, setDemoRole: () => {},
};

/** Renders `element` at `path` inside a memory router (and a signed-out session). */
function InRouter({ element, path = '/', url = path }: { element: React.ReactNode; path?: string; url?: string }) {
  const router = createMemoryRouter([{ path, element }, { path: '*', element }], { initialEntries: [url] });
  return (
    <SessionContext.Provider value={signedOut}>
      <RouterProvider router={router} />
    </SessionContext.Provider>
  );
}

const meta: Meta = { title: 'Shell/Pages', parameters: { layout: 'fullscreen' } };
export default meta;
type Story = StoryObj;

export const Login: Story = { render: () => <div className="h-screen"><InRouter path="/login" element={<LoginPage />} /></div> };

export const NotFound: Story = { render: () => <div className="h-screen bg-surface-page"><InRouter element={<NotFoundPage />} /></div> };

export const Tabs: Story = {
  name: 'Page tabs (route-linked)',
  parameters: { layout: 'padded' },
  render: () => (
    <InRouter
      path="/dashboard/*"
      url="/dashboard/report"
      element={
        <PageTabs
          label="Dashboard sections"
          tabs={[
            { label: 'Dashboard', to: '/dashboard', end: true },
            { label: 'Report', to: '/dashboard/report' },
            { label: 'My Courses', to: '/dashboard/my-courses' },
          ]}
        />
      }
    />
  ),
};

export const DemoBanner: Story = {
  name: 'Demo role banner',
  parameters: { layout: 'padded' },
  render: () => <DemoRoleBanner role="credit_manager" accountRole="site_admin" onReset={() => {}} icon={<Eye aria-hidden className="size-4" />} />,
};
