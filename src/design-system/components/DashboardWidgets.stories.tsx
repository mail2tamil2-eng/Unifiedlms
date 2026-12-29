import type { Meta, StoryObj } from '@storybook/react-vite';
import { CircleAlert, Clock, FileX, UserX, X } from 'lucide-react';
import { Avatar } from './Avatar';
import { AlertFlag, CardSection, DashboardCard, EventList, MetricRow, ProgressRow, RankedList, StatTile, StatTileGrid } from './DashboardWidgets';

const meta = {
  title: 'Components/Dashboard widgets',
  tags: ['autodocs'],
  parameters: { a11y: { test: 'error' }, layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const CardWithTiles: Story = {
  render: () => (
    <DashboardCard title="Course Overview" to="#" className="w-96">
      <StatTileGrid>
        <StatTile tone="blue" value={248} label="Total" />
        <StatTile tone="green" value={184} label="Active" />
        <StatTile tone="violet" value={16} label="Hidden" />
        <StatTile tone="amber" value={32} label="Upcoming" />
        <StatTile tone="red" value={18} label="Expired" />
      </StatTileGrid>
      <AlertFlag icon={CircleAlert}>83 Mandatory Courses</AlertFlag>
      <CardSection title="ILT Session">
        <StatTileGrid columns={2}>
          <StatTile tone="green" value={18} label="Completed" />
          <StatTile tone="blue" value={6} label="Upcoming" />
        </StatTileGrid>
      </CardSection>
    </DashboardCard>
  ),
};

export const TileVariants: Story = {
  render: () => (
    <div className="grid w-[640px] grid-cols-3 gap-3">
      <StatTile tone="white" layout="label-first" value="21/140" label="eLearning Courses" />
      <StatTile tone="green" toneValue align="center" value={45} label="Completed" />
      <StatTile tone="amber" toneValue layout="inline" value={22} label="Active" />
    </div>
  ),
};

export const Metrics: Story = {
  render: () => (
    <div className="w-96 space-y-3">
      <MetricRow icon={UserX} tone="amber" label="Idle users" value={142} />
      <MetricRow icon={Clock} tone="red" toneValue label="Expiring in 7 Days" description="Courses nearing deadline" value={8} />
      <MetricRow icon={FileX} tone="violet" toneValue accent label="Non-Enrolled Courses" description="No learners assigned" value={24} />
      <AlertFlag icon={X} tone="red">30 Not enrolled User</AlertFlag>
    </div>
  ),
};

export const Ranked: Story = {
  render: () => (
    <RankedList
      className="w-96"
      label="Top learners"
      items={[
        { id: '1', name: 'Sarah Johnson', detail: 'Level 1', value: '2,840', unit: 'points', avatar: <Avatar name="Sarah Johnson" size="sm" /> },
        { id: '2', name: 'Mike Chen', detail: 'Level 2', value: '2,653', unit: 'points', avatar: <Avatar name="Mike Chen" tone="blue" size="sm" /> },
      ]}
    />
  ),
};

export const Events: Story = {
  render: () => (
    <EventList
      showDays
      className="w-[420px]"
      items={[
        { id: '1', title: 'Onboarding Webinar', kind: 'E-learning', when: 'Aug 5, 2026 10:00 AM — 11:30 AM', attendees: 42, day: { date: '5', month: 'Aug' } },
        { id: '2', title: 'Safety Training ILT', kind: 'Virtual', when: 'Aug 5, 2026 12:00 AM — Aug 6, 2026 01:00 PM' },
        { id: '3', title: 'Product Launch Event', kind: 'Event', when: 'Aug 8, 2026 02:00 PM', day: { date: '8', month: 'Aug' } },
        { id: '4', title: 'Leadership Workshop', kind: 'Classroom', when: 'Aug 12, 2026 02:00 PM', day: { date: '12', month: 'Aug' } },
      ]}
    />
  ),
};

export const Progress: Story = {
  render: () => (
    <div className="w-96 space-y-4">
      <ProgressRow label="Cybersecurity Fundamentals" value={85} />
      <ProgressRow label="Objection handling" value={100} trailing="85 Users" />
      <ProgressRow label="Course progress" hideLabel value={45} size="md" />
    </div>
  ),
};
