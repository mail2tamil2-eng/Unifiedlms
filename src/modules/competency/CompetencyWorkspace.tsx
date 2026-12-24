import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router';
import { BarChart2, GraduationCap, Layers, ListChecks, Map, RotateCcw, Route, Settings2, TrendingUp, type LucideIcon } from 'lucide-react';
import { ConfirmDialog, notify } from '@/design-system';
import { type Data, key, readData, seed } from './source/model';
import { CompetencyLibrary, type LibraryIntent } from './source/CompetencyLibrary';
import { LibrarySettings } from './source/LibrarySettings';
import { LearnerProgress } from './source/LearnerProgress';
import { ManagerProgress } from './source/ManagerProgress';
import { LearnerSkillReport } from './source/LearnerSkillReport';
import { CareerProgressionConfig } from './source/CareerProgressionConfig';
import { Learning, Reports, RoleMapping } from './source/Workflows';
import { type WorkflowData, applyPlans, workflowSeed } from './source/workflowModel';
import { adminTabs, learnerPaths } from './paths';
import { notifyCompetencyChanged } from './badges';
import './source/competency.css';
import './source/design-system.css';
import './source/platform-theme.css';
import './source/role-mapping.css';
import './axle.css';

export type AdminTab = keyof typeof adminTabs;
export type LearnerTab = 'learner' | 'learner-report';
export type Tab = AdminTab | LearnerTab | 'manager';

const ADMIN_TABS: ReadonlyArray<readonly [AdminTab, string, LucideIcon]> = [
  ['settings', 'Library Settings', Settings2],
  ['library', 'Competency Framework', Layers],
  ['roles', 'Role Mapping', Map],
  ['assignments', 'User Level Update', BarChart2],
  ['career-progression', 'Role Progression', Route],
  ['reports', 'Reports', ListChecks],
];
const LEARNER_TABS: ReadonlyArray<readonly [LearnerTab, string, LucideIcon, string]> = [
  ['learner', 'My Learning', GraduationCap, learnerPaths.learning],
  ['learner-report', 'Skill Progress Report', TrendingUp, learnerPaths.report],
];

/**
 * Competency workspace (source: `mail2tamil2-eng/competency` CompetencyManagementPage, Phase 11, D-30).
 * Kept from the source: the heading, the `.cm` styles, saving to `axle-competency-v1`, and reconciling
 * scheduled plans when the workspace opens. Changed: each tab has its own URL, the header's view switch is
 * the shell's role (Org Admin, Reporting Manager, Learner), and "Reset Demo Data" moved from the header
 * into the page heading.
 */
export function CompetencyWorkspace({ tab }: { tab: Tab }) {
  const location = useLocation();
  const [data, setData] = useState<Data>(readData);
  const [query, setQuery] = useState('');
  const [learnerKey, setLearnerKey] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [libraryIntent] = useState<LibraryIntent>(null);
  const isLearner = tab === 'learner' || tab === 'learner-report';

  const commit = (next: Data, message: string) => {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setData(next);
      notifyCompetencyChanged();
      notify.success(message);
      return true;
    } catch {
      notify.error('Unable to save. Browser storage may be full or unavailable. Your changes have not been saved.');
      return false;
    }
  };
  const work = data.workflow || workflowSeed;
  const saveWorkflow = (next: Data, workflow: WorkflowData, message: string) => commit({ ...next, workflow }, message);

  // Dynamic and scheduled plans reconcile when the workspace opens (source behaviour).
  useEffect(() => {
    const current = readData();
    const next = applyPlans(current, current.workflow || structuredClone(workflowSeed), new Date().toLocaleDateString('en-CA'));
    if (
      JSON.stringify(next.data.assignments) !== JSON.stringify(current.assignments) ||
      JSON.stringify(next.work.plans) !== JSON.stringify((current.workflow || workflowSeed).plans)
    ) {
      try {
        const updated = { ...next.data, workflow: next.work };
        localStorage.setItem(key, JSON.stringify(updated));
        setData(updated);
        notifyCompetencyChanged();
      } catch {
        notify.error('Scheduled assignments could not be saved.');
      }
    }
  }, []);

  // A new tab starts with an empty library search, as the source's tab buttons did.
  useEffect(() => setQuery(''), [tab]);

  const tabs = isLearner
    ? LEARNER_TABS.map(([id, label, Icon, to]) => ({ id, label, Icon, to }))
    : tab === 'manager'
      ? []
      : ADMIN_TABS.map(([id, label, Icon]) => ({ id, label, Icon, to: adminTabs[id] }));

  return (
    <div className="cm">
      <div className="cm-heading">
        <div className="cm-heading-icon">
          <Layers size={24} aria-hidden />
        </div>
        <div>
          <h1>Competency Management</h1>
          <p>Build capabilities. Close skill gaps. Help your people grow.</p>
        </div>
        <button type="button" className="cm-button cm-reset-demo" onClick={() => setConfirmReset(true)}>
          <RotateCcw size={16} aria-hidden />
          Reset Demo Data
        </button>
      </div>

      {tabs.length > 0 && (
        <nav className="cm-tabs" aria-label="Competency Sections">
          {tabs.map(({ id, label, Icon, to }) => (
            <NavLink key={id} to={to} end className={({ isActive }) => (isActive ? 'active' : '')}>
              <Icon size={17} aria-hidden />
              {label}
            </NavLink>
          ))}
        </nav>
      )}
      <div className="cm-body">
        {tab === 'library' && (
          <CompetencyLibrary
            data={data}
            query={query}
            onQuery={setQuery}
            intent={libraryIntent}
            onSettings={() => undefined}
            commit={commit}
            work={work}
            onSaveWork={(next, msg) => saveWorkflow(data, next, msg)}
          />
        )}
        {tab === 'settings' && <LibrarySettings data={data} initialSection="categories" commit={commit} />}
        {tab === 'roles' && <RoleMapping data={data} work={work} save={saveWorkflow} />}
        {tab === 'learner' && (
          <Learning data={data} work={work} save={saveWorkflow} learnerKey={learnerKey} onLearnerChange={setLearnerKey} />
        )}
        {tab === 'learner-report' && <LearnerSkillReport data={data} work={work} />}
        {tab === 'manager' && <ManagerProgress key={location.pathname} data={data} work={work} save={saveWorkflow} />}
        {tab === 'career-progression' && <CareerProgressionConfig data={data} work={work} save={saveWorkflow} />}
        {tab === 'reports' && <Reports data={data} work={work} />}
        {tab === 'assignments' && <LearnerProgress data={data} work={work} save={saveWorkflow} />}
      </div>
      <ConfirmDialog
        open={confirmReset}
        onOpenChange={setConfirmReset}
        title="Reset demo data?"
        description="This will erase all your changes and restore the original demo records. This cannot be undone."
        confirmLabel="Yes, Reset"
        onConfirm={() => {
          const fresh = { ...seed, workflow: workflowSeed };
          localStorage.setItem(key, JSON.stringify(fresh));
          setData(fresh);
          notifyCompetencyChanged();
          setConfirmReset(false);
          notify.success('Demo data restored');
        }}
      />
    </div>
  );
}
