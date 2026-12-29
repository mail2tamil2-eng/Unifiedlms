import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import type { Role } from '@/platform/auth/roles';
import { SessionContext, type Session } from '@/platform/auth/session-context';
import { mySkills } from './data';
import PersonalDashboard from './pages/PersonalDashboard';
import AdminReport from './pages/AdminReport';
import MyTeam from './pages/MyTeam';
import TeamReport from './pages/TeamReport';
import TrainingAnalytics from './pages/TrainingAnalytics';
import { MySkillsCard } from './widgets/personal';

const sessionFor = (role: Role): Session => ({
  user: { id: 'demo', email: 'prakashraj@example.com', name: 'Prakashraj', role },
  role,
  demoRole: null,
  tenant: null,
  login: async () => true,
  logout: () => {},
  setDemoRole: () => {},
});

/** A dashboard page without the app shell, signed in as `viewAs`. */
function AsRole({ viewAs, children }: { viewAs: Role; children: ReactNode }) {
  const router = createMemoryRouter([{ path: '*', element: <main className="bg-surface-page p-8">{children}</main> }]);
  return (
    <SessionContext.Provider value={sessionFor(viewAs)}>
      <RouterProvider router={router} />
    </SessionContext.Provider>
  );
}

const meta: Meta = {
  title: 'Modules/Dashboards',
  parameters: { layout: 'fullscreen' },
};
export default meta;
type Story = StoryObj;

export const LearnerDashboard: Story = { render: () => <AsRole viewAs="learner"><PersonalDashboard /></AsRole> };
export const TrainerDashboard: Story = { render: () => <AsRole viewAs="trainer"><PersonalDashboard /></AsRole> };
export const TrainerTrainingAnalytics: Story = { name: 'Trainer: Training Analytics', render: () => <AsRole viewAs="trainer"><TrainingAnalytics /></AsRole> };
export const ManagerDashboard: Story = { name: 'Reporting Manager dashboard', render: () => <AsRole viewAs="reporting_manager"><PersonalDashboard /></AsRole> };
export const ManagerMyTeam: Story = { name: 'Reporting Manager: My Team', render: () => <AsRole viewAs="reporting_manager"><MyTeam /></AsRole> };
export const ManagerTeamReport: Story = { name: 'Reporting Manager: Team Report', render: () => <AsRole viewAs="reporting_manager"><TeamReport /></AsRole> };
export const AdminReportPage: Story = { name: 'Admin: Report', render: () => <AsRole viewAs="site_admin"><AdminReport /></AsRole> };

/** The three My Skills states from the Figma "My Skills widget" component (no career path). */
export const MySkillsStates: Story = {
  name: 'My Skills states',
  render: () => (
    <AsRole viewAs="learner">
      <div className="grid max-w-[1000px] grid-cols-2 gap-6">
        <MySkillsCard skills={{ ...mySkills, careerPath: undefined }} />
        <MySkillsCard skills={{ currentRole: 'Sales Executive', achieved: 24, inProgress: 0, notStarted: 0 }} />
        <MySkillsCard skills={{ currentRole: 'Sales Executive', achieved: 0, inProgress: 0, notStarted: 24 }} />
      </div>
    </AsRole>
  ),
};
