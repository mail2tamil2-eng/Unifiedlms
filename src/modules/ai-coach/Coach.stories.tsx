import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { CoachApp } from './CoachApp';
import { PAGE_PATH, type CoachPage } from './paths';
import { Chat } from './Chat';
import { SourceForm } from './SourceForm';
import { Report } from './Report';
import { initialSources, initialSessions, type Role } from './model';
import './coach.css';

/** Stories from the source Coach.stories.tsx; screens render inside a memory router as they now use routes. */
function InRouter({ children, path = '/' }: { children: ReactNode; path?: string }) {
  const router = createMemoryRouter([{ path: '*', element: children }], { initialEntries: [path] });
  return <RouterProvider router={router} />;
}
const screen = (role: Role, page: CoachPage) => () => (
  <InRouter path={PAGE_PATH[page]}>
    <div className="p-8"><CoachApp role={role} page={page} isolated /></div>
  </InRouter>
);

const meta: Meta = { title: 'Modules/AI Coach', parameters: { layout: 'fullscreen' } };
export default meta;
type Story = StoryObj;

export const Admin: Story = { render: screen('Admin', 'sources') };
export const Learner: Story = { render: screen('Learner', 'courses') };
export const DraftPreview: Story = { render: () => <div className="coach-module"><div className="panel max-w-2xl m-6"><Chat name="AI Coach" content={initialSources[1].content} preview /></div></div> };
export const AssessmentProtection: Story = { render: () => <div className="coach-module"><div className="panel max-w-2xl m-6"><Chat name="AI Coach" content={initialSources[1].content} assessment /></div></div> };
export const AddKnowledgeSource: Story = { render: () => <div className="coach-module p-8"><SourceForm sources={initialSources} onClose={() => {}} onSave={() => {}} /></div> };
export const EditPublishedSource: Story = { render: () => <div className="coach-module p-8"><SourceForm source={initialSources[1]} sources={initialSources} onClose={() => {}} onSave={() => {}} /></div> };
export const ConversationHistory: Story = { render: () => <div className="coach-module p-8"><Report sessions={initialSessions} /></div> };
export const EmptyConversationHistory: Story = { render: () => <div className="coach-module p-8"><Report sessions={[]} /></div> };
