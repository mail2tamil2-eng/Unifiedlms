import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import TenantCreditPage from './pages/TenantCreditPage';
import PlanManagementPage from './pages/PlanManagementPage';
import CreditMonitoringPage from './pages/CreditMonitoringPage';
import OrgCreditDashboardPage from './pages/OrgCreditDashboardPage';
import { RoleContext, type AppRole } from './role';

/** Pages without the app shell; the role comes from the same context the module provides. */
function As({ role, children }: { role: AppRole; children: ReactNode }) {
  return (
    <RoleContext.Provider value={{ role }}>
      <div className="min-h-screen bg-surface-page p-8">{children}</div>
    </RoleContext.Provider>
  );
}

const meta = {
  title: 'Modules/AI Credits',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const CreditManagementSiteAdmin: Story = { name: 'Credit Management (Site Admin)', render: () => <As role="site-admin"><TenantCreditPage /></As> };
export const CreditManagementCreditManager: Story = { name: 'Credit Management (Credit Manager)', render: () => <As role="credit-manager"><TenantCreditPage /></As> };
export const OrgAdminCredits: Story = { name: 'AI Credits (Org Admin)', render: () => <As role="org-admin"><TenantCreditPage /></As> };
export const PlanManagement: Story = { render: () => <As role="site-admin"><PlanManagementPage /></As> };
export const CreditMonitoring: Story = { render: () => <As role="site-admin"><CreditMonitoringPage /></As> };
/** Not routed in the source app either (kept with its story, see README). */
export const OrgCreditDashboard: Story = { name: 'Org Credit Dashboard (unrouted)', render: () => <As role="org-admin"><OrgCreditDashboardPage /></As> };
