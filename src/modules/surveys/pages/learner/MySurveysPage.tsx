/** My Surveys (source: Survey User MySurveysPage). */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Calendar, CheckCircle2, ClipboardList, SearchX, X } from 'lucide-react';
import { Button, Chip, EmptyState, PageHeader, SearchBar } from '@/design-system/components';
import { cn } from '@/design-system/utils/cn';
import { AssignmentStatusBadge } from '../../components/StatusBadges';
import { assignmentQuestionCount, daysUntil } from '../../domain/model';
import { useSurveys } from '../../domain/store';
import type { AssignmentStatus } from '../../domain/types';
import { surveyPaths } from '../../paths';

const shortDate = (d: string) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const FILTERS: { key: 'all' | AssignmentStatus; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'yet_to_start', label: 'Yet to Start' },
  { key: 'pending', label: 'Pending' },
  { key: 'completed', label: 'Completed' },
];

export default function MySurveysPage() {
  const navigate = useNavigate();
  const { assignments } = useSurveys();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | AssignmentStatus>('all');

  const q = query.toLowerCase();
  const shown = assignments.filter(
    (s) => (filter === 'all' || s.status === filter) && (s.title.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)),
  );
  const count = (status: AssignmentStatus) => assignments.filter((s) => s.status === status).length;
  const stats = [
    { label: 'Yet to Start', value: count('yet_to_start'), cls: 'text-amber-700' },
    { label: 'In Progress', value: count('pending'), cls: 'text-primary' },
    { label: 'Completed', value: count('completed'), cls: 'text-green-700' },
  ];

  return (
    <div className="mx-auto max-w-[1280px] space-y-5">
      <PageHeader
        title="My Surveys"
        breadcrumbs={[{ label: 'Dashboard', onClick: () => navigate('/dashboard') }, { label: 'My Surveys' }]}
        actions={
          <dl className="m-0 flex items-center gap-6">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col items-center">
                <dt className="order-2 mt-0.5 text-xs text-fg-muted">{s.label}</dt>
                <dd className={cn('order-1 m-0 text-2xl font-bold', s.cls)}>{s.value}</dd>
              </div>
            ))}
          </dl>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <SearchBar value={query} onChange={setQuery} placeholder="Search surveys..." label="Search surveys" className="min-w-[240px] flex-1" />
        <div role="group" aria-label="Filter by status" className="flex shrink-0 flex-wrap items-center gap-1.5">
          {FILTERS.map((f) => (
            <Chip key={f.key} selected={filter === f.key} onClick={() => setFilter(f.key)} className="px-4 py-2">
              {f.label}
            </Chip>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="rounded-xl border border-border bg-white">
          {query || filter !== 'all' ? (
            <EmptyState
              icon={SearchX}
              title="No results found"
              description="No surveys match your current search or filter criteria. Try adjusting them."
              action={<Button variant="soft" size="sm" leftIcon={<X className="size-3.5" />} onClick={() => { setQuery(''); setFilter('all'); }}>Clear filters</Button>}
            />
          ) : (
            <EmptyState
              icon={ClipboardList}
              title="No surveys assigned yet"
              description="You don't have any surveys assigned right now. Once your administrator assigns one, it will appear here."
            />
          )}
        </div>
      ) : (
        <ul className="m-0 list-none space-y-3 p-0" aria-label="Surveys">
          {shown.map((s) => {
            const actionable = s.status === 'yet_to_start' || s.status === 'pending';
            const days = daysUntil(s.dueDate);
            const overdue = actionable && days < 0;
            const dueSoon = actionable && days >= 0 && days <= 3;
            const cta = s.status === 'yet_to_start' ? 'Start Survey' : s.status === 'pending' ? 'Continue Survey' : 'View My Response';
            const to = actionable ? surveyPaths.take(s.id) : s.status === 'completed' ? surveyPaths.response(s.id) : null;
            return (
              <li
                key={s.id}
                className={cn(
                  'relative rounded-xl border border-border bg-white p-5 transition-shadow',
                  to && 'hover:shadow-md',
                  s.status === 'yet_to_start' && 'border-l-[3px] border-l-amber-400',
                )}
              >
                <div className="mb-2 flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <h2 className="m-0 text-sm font-semibold text-fg">{s.title}</h2>
                      {s.isUrgent && actionable && <span className="rounded bg-red-100 px-1.5 py-0.5 text-xs font-medium text-red-700">Urgent</span>}
                    </div>
                    <p className="m-0 text-xs text-fg-muted">{s.description}</p>
                  </div>
                  <AssignmentStatusBadge status={s.status} />
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-fg-muted">
                  <span className="flex items-center gap-1.5"><ClipboardList aria-hidden className="size-3.5" />{assignmentQuestionCount(s)} questions</span>
                  <span className="flex items-center gap-1.5"><Calendar aria-hidden className="size-3.5" />Start: {shortDate(s.startDate)}</span>
                  {s.status === 'completed' && s.completedDate ? (
                    <span className="flex items-center gap-1.5"><Calendar aria-hidden className="size-3.5" />Completed on {shortDate(s.completedDate)}</span>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <Calendar aria-hidden className="size-3.5" />
                      Due {shortDate(s.dueDate)}
                      {actionable && (
                        <span className={cn(overdue ? 'font-medium text-danger' : dueSoon ? 'font-medium text-orange-700' : undefined)}>
                          ({overdue ? `${Math.abs(days)} days overdue` : `${days} days left`})
                        </span>
                      )}
                    </span>
                  )}
                </div>

                {to && (
                  <div className="mt-4">
                    {/* The whole card opens the survey, as in the source; the link is the one control (stretched). */}
                    <Link
                      to={to}
                      aria-label={`${cta}: ${s.title}`}
                      className={cn(
                        'inline-flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-semibold transition-colors after:absolute after:inset-0 after:rounded-xl',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
                        s.status === 'yet_to_start' && 'bg-accent-strong text-white hover:bg-accent-strong-hover',
                        s.status === 'pending' && 'bg-primary text-white hover:bg-primary-hover',
                        s.status === 'completed' && 'border border-green-200 bg-green-50 text-green-800 hover:bg-green-100',
                      )}
                    >
                      {s.status === 'completed' && <CheckCircle2 aria-hidden className="size-4" />}
                      {cta}
                    </Link>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
