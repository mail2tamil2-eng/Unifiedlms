/**
 * Target Audience and Exclusions (source: SurveyBuilderPage). Selections from all tabs combine; choosing
 * All Learners locks the other tabs. In the source, clicking the All Learners tab itself toggled the
 * selection; here the tab only shows its panel and the panel's button selects (D-28).
 */
import { useState, type ReactNode } from 'react';
import { Briefcase, Building2, ChevronDown, Lock, UserCheck, Users, Users2 } from 'lucide-react';
import { Button, Chip, SearchBar, Tabs } from '@/design-system/components';
import { cn } from '@/design-system/utils/cn';
import { audienceChips, exclusionPool, hasAudience, matchesLearner, EMPTY_AUDIENCE } from '../domain/model';
import { COHORTS, DEPARTMENTS, DESIGNATIONS, LEARNERS } from '../domain/seed';
import type { Audience } from '../domain/types';

type ListKey = 'learners' | 'cohorts' | 'departments' | 'designations';

const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

function CheckRow({ checked, onChange, children }: { checked: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <label className={cn('flex cursor-pointer items-center gap-3 rounded-lg px-3 py-3 transition-colors', checked ? 'bg-primary-soft' : 'hover:bg-surface-page')}>
      <input type="checkbox" checked={checked} onChange={onChange} className="size-4 shrink-0 rounded accent-[var(--color-primary)]" />
      <div className="min-w-0 flex-1">{children}</div>
    </label>
  );
}

function ListPanel({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  return (
    <div className="pt-5">
      <div className="mb-3 flex items-center justify-between">
        <p className="m-0 text-[13px] font-semibold text-fg-body">{title}</p>
        {count > 0 && <span className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary-strong">{count} selected</span>}
      </div>
      <div role="group" aria-label={title} className="max-h-64 space-y-1 overflow-y-auto rounded-lg border border-border p-1">{children}</div>
    </div>
  );
}

const Locked = () => (
  <div className="py-10 text-center">
    <span aria-hidden className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-surface-muted"><Lock className="size-5 text-fg-muted" /></span>
    <p className="m-0 mb-1 text-sm font-semibold text-fg-secondary">Locked — All Learners is selected</p>
    <p className="m-0 text-xs text-fg-muted">Deselect "All Learners" to target specific groups</p>
  </div>
);

export function AudiencePicker({ audience, onAudience, excluded, onExcluded }: {
  audience: Audience;
  onAudience: (a: Audience) => void;
  excluded: string[];
  onExcluded: (ids: string[]) => void;
}) {
  const [tab, setTab] = useState(audience.all ? 'all' : 'individual');
  const [learnerQuery, setLearnerQuery] = useState('');
  const [exclusionOpen, setExclusionOpen] = useState(false);
  const [exclusionQuery, setExclusionQuery] = useState('');
  const set = (key: ListKey, value: string) => onAudience({ ...audience, [key]: toggle(audience[key], value) });

  const pool = exclusionPool(audience, LEARNERS);
  const poolShown = pool.filter((l) => matchesLearner(l, exclusionQuery));
  const outOfScope = exclusionQuery.trim() !== '' && poolShown.length === 0 && LEARNERS.some((l) => matchesLearner(l, exclusionQuery));
  const chips = audienceChips(audience);

  const panel = (content: ReactNode) => (audience.all ? <Locked /> : content);

  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <p className="m-0 text-sm text-fg-secondary">Selections from multiple tabs combine together</p>
        {hasAudience(audience) && (
          <Button variant="danger" size="sm" onClick={() => onAudience(EMPTY_AUDIENCE)}>Clear All</Button>
        )}
      </div>

      <Tabs
        aria-label="Target audience"
        value={tab}
        onValueChange={setTab}
        className="mt-3"
        items={[
          {
            value: 'all',
            label: 'All Learners',
            icon: <Users className="size-4" />,
            content: (
              <div className="py-8 text-center">
                <span aria-hidden className={cn('mx-auto mb-4 flex size-16 items-center justify-center rounded-full', audience.all ? 'bg-primary-soft' : 'bg-surface-muted')}>
                  <Users className={cn('size-8', audience.all ? 'text-primary' : 'text-fg-muted')} />
                </span>
                <p className="m-0 mb-1 text-base font-semibold text-fg">{audience.all ? 'All Learners Selected' : 'Target All Learners'}</p>
                <p className="m-0 mb-5 text-sm text-fg-secondary">
                  {audience.all
                    ? 'Every learner in the system will receive this survey. Other targeting options are disabled.'
                    : 'Select all learners, or use the other tabs to target specific groups.'}
                </p>
                {audience.all ? (
                  <Button variant="danger" size="sm" onClick={() => onAudience({ ...audience, all: false })}>Deselect All Learners</Button>
                ) : (
                  <Button size="sm" onClick={() => onAudience({ ...audience, all: true })}>Select All Learners</Button>
                )}
              </div>
            ),
          },
          {
            value: 'individual',
            label: 'Individual Learners',
            icon: <UserCheck className="size-4" />,
            count: audience.all ? undefined : audience.learners.length || undefined,
            content: panel((
              <>
                <div className="pt-5">
                  <SearchBar value={learnerQuery} onChange={setLearnerQuery} placeholder="Search by name or email..." label="Search learners" size="sm" />
                </div>
                <ListPanel title="Select Learners" count={audience.learners.length}>
                  {LEARNERS.filter((l) => matchesLearner(l, learnerQuery)).map((l) => (
                    <CheckRow key={l.id} checked={audience.learners.includes(l.id)} onChange={() => set('learners', l.id)}>
                      <p className="m-0 text-sm font-medium text-fg">{l.name}</p>
                      <p className="m-0 truncate text-xs text-fg-muted">{l.email}</p>
                    </CheckRow>
                  ))}
                </ListPanel>
              </>
            )),
          },
          {
            value: 'cohort',
            label: 'Specific Cohorts',
            icon: <Users2 className="size-4" />,
            count: audience.all ? undefined : audience.cohorts.length || undefined,
            content: panel((
              <ListPanel title="Select Cohorts" count={audience.cohorts.length}>
                {COHORTS.map((c) => (
                  <CheckRow key={c.id} checked={audience.cohorts.includes(c.id)} onChange={() => set('cohorts', c.id)}>
                    <span className="text-sm text-fg-body">{c.name}</span>
                  </CheckRow>
                ))}
              </ListPanel>
            )),
          },
          {
            value: 'department',
            label: 'Department',
            icon: <Building2 className="size-4" />,
            count: audience.all ? undefined : audience.departments.length || undefined,
            content: panel((
              <ListPanel title="Select Departments" count={audience.departments.length}>
                {DEPARTMENTS.map((d) => (
                  <CheckRow key={d} checked={audience.departments.includes(d)} onChange={() => set('departments', d)}>
                    <span className="text-sm text-fg-body">{d}</span>
                  </CheckRow>
                ))}
              </ListPanel>
            )),
          },
          {
            value: 'designation',
            label: 'Designation',
            icon: <Briefcase className="size-4" />,
            count: audience.all ? undefined : audience.designations.length || undefined,
            content: panel((
              <ListPanel title="Select Designations" count={audience.designations.length}>
                {DESIGNATIONS.map((d) => (
                  <CheckRow key={d} checked={audience.designations.includes(d)} onChange={() => set('designations', d)}>
                    <span className="text-sm text-fg-body">{d}</span>
                  </CheckRow>
                ))}
              </ListPanel>
            )),
          },
        ]}
      />

      {chips.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-surface-page p-3" aria-live="polite">
          <span className="text-xs font-semibold text-fg-secondary">Sending to:</span>
          {chips.map((c) => <Chip key={c}>{c}</Chip>)}
        </div>
      )}

      <div className="mt-5">
        <p className="m-0 mb-2 text-[13px] font-semibold text-fg-body">
          Exclusions <span className="font-normal text-fg-muted">(optional)</span>
        </p>
        <button
          type="button"
          aria-expanded={exclusionOpen}
          aria-controls="survey-exclusions"
          onClick={() => setExclusionOpen((v) => !v)}
          className="flex w-full items-center justify-between rounded-lg border border-border-field bg-white px-3 py-[9px] text-left text-[13px] hover:bg-surface-page focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className={excluded.length ? 'text-fg' : 'text-fg-muted'}>
            {excluded.length ? `${excluded.length} learner(s) excluded` : 'Select learners to exclude...'}
          </span>
          <ChevronDown aria-hidden className={cn('size-4 text-fg-muted transition-transform', exclusionOpen && 'rotate-180')} />
        </button>
        {exclusionOpen && (
          <div id="survey-exclusions" className="mt-2 rounded-lg border border-border bg-white shadow-popover">
            <div className="border-b border-border p-3">
              <SearchBar value={exclusionQuery} onChange={setExclusionQuery} placeholder="Search learners..." label="Search learners to exclude" size="sm" aria-invalid={outOfScope || undefined} />
              {outOfScope && <p role="alert" className="m-0 mt-1.5 text-xs text-danger">This person is not in the selected target audience</p>}
            </div>
            <div role="group" aria-label="Learners to exclude" className="max-h-56 overflow-y-auto p-1">
              {poolShown.map((l) => (
                <CheckRow key={l.id} checked={excluded.includes(l.id)} onChange={() => onExcluded(toggle(excluded, l.id))}>
                  <p className="m-0 text-sm font-medium text-fg">{l.name}</p>
                  <p className="m-0 truncate text-xs text-fg-muted">{l.email}</p>
                </CheckRow>
              ))}
              {poolShown.length === 0 && !outOfScope && (
                <p className="m-0 py-6 text-center text-sm text-fg-muted">{exclusionQuery.trim() ? 'No learners found' : 'No audience selected yet'}</p>
              )}
            </div>
          </div>
        )}
        {excluded.length > 0 && <p className="m-0 mt-2 text-xs text-fg-secondary">{excluded.length} learner(s) will not receive this survey</p>}
      </div>
    </div>
  );
}
