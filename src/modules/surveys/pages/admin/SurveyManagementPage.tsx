/** Survey Management (source: Survey Admin SurveyManagementPage): surveys list and templates. */
import { useState, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { AlertCircle, BarChart3, Calendar, ClipboardList, Copy, PenLine, Plus, Trash2, Users } from 'lucide-react';
import {
  Button, ConfirmDialog, EmptyState, FormField, IconButton, notify, PageHeader, Pagination, ProgressRow, SearchBar, SelectInput, StatusBadge, Tabs,
} from '@/design-system/components';
import { SurveyStatusBadge } from '../../components/StatusBadges';
import { audienceLabel, responseRate } from '../../domain/model';
import { useSurveys } from '../../domain/store';
import type { Survey } from '../../domain/types';
import { surveyPaths } from '../../paths';

const PAGE_SIZE = 5;
const STATUS_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'draft', label: 'Draft' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'active', label: 'Active' },
  { value: 'closed', label: 'Closed' },
];

export default function SurveyManagementPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const view = params.get('view') === 'templates' ? 'templates' : 'list';
  const { surveys } = useSurveys();
  const templates = surveys.filter((s) => s.isTemplate);

  return (
    <div className="mx-auto max-w-[1280px] space-y-5">
      <PageHeader
        title="Survey Management"
        breadcrumbs={[{ label: 'Dashboard', onClick: () => navigate('/dashboard') }, { label: 'Survey Management' }]}
        actions={<Button leftIcon={<Plus className="size-4" />} onClick={() => navigate(surveyPaths.create())}>Create Survey</Button>}
      />
      <Tabs
        aria-label="Survey views"
        variant="pills"
        value={view}
        onValueChange={(v) => setParams(v === 'templates' ? { view: 'templates' } : {}, { replace: true })}
        items={[
          { value: 'list', label: 'Surveys', content: <SurveyList /> },
          { value: 'templates', label: 'Templates', count: templates.length, content: <TemplateGrid templates={templates} /> },
        ]}
      />
    </div>
  );
}

function SurveyList() {
  const navigate = useNavigate();
  const store = useSurveys();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<Survey | null>(null);

  const q = query.toLowerCase();
  const shown = store.surveys.filter(
    (s) => !s.isTemplate && (status === 'all' || s.status === status) && (s.title.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)),
  );
  const pageCount = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const rows = shown.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  return (
    <div className="mt-5 space-y-5">
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-border bg-white p-5 md:grid-cols-2">
        <FormField label="Search">
          {({ id }) => <SearchBar id={id} value={query} onChange={(v) => { setQuery(v); setPage(1); }} placeholder="Search surveys..." label="Search surveys" />}
        </FormField>
        <FormField label="Status">
          {({ id }) => <SelectInput id={id} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} options={STATUS_OPTIONS} />}
        </FormField>
      </div>

      <div className="rounded-xl border border-border bg-white shadow-xs">
        {rows.length === 0 ? (
          <EmptyState icon={ClipboardList} title="No surveys found" description="Create your first survey to get started" />
        ) : (
          <>
            <ul className="m-0 list-none divide-y divide-border p-0" aria-label="Surveys">
              {rows.map((s) => {
                const rate = responseRate(s);
                return (
                  <li key={s.id} className="relative flex items-start justify-between gap-4 p-6 transition-colors hover:bg-surface-page">
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-3">
                        <h2 className="m-0 text-base font-bold text-fg">
                          {/* The whole row opens the details, as in the source (stretched link). */}
                          <Link to={surveyPaths.details(s.id)} className="after:absolute after:inset-0 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                            {s.title}
                          </Link>
                        </h2>
                        <SurveyStatusBadge status={s.status} />
                      </div>
                      <p className="m-0 mb-3 text-sm text-fg-secondary">{s.description}</p>
                      <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 text-sm text-fg-secondary">
                        <Meta icon={<Users />}>{audienceLabel(s)}</Meta>
                        <Meta icon={<ClipboardList />}>{s.totalQuestions} questions</Meta>
                        <Meta icon={<BarChart3 />}>{s.totalResponses}/{s.targetResponses || 0} responses</Meta>
                        {s.startDate && s.endDate && <Meta icon={<Calendar />}>{s.startDate} - {s.endDate}</Meta>}
                        {s.reminderDays ? <Meta icon={<AlertCircle />}>Reminder: {s.reminderDays} days</Meta> : null}
                      </div>
                      {s.status === 'active' && rate !== null && (
                        <ProgressRow label="Response Rate" value={Math.min(rate, 100)} trailing={`${rate}%`} size="md" className="mt-3 max-w-xl" />
                      )}
                    </div>
                    <div className="relative z-10 flex shrink-0 items-center gap-1">
                      <IconButton variant="table" tone="primary" label={`Edit ${s.title}`} icon={<PenLine />} onClick={() => navigate(surveyPaths.edit(s.id))} />
                      <IconButton
                        variant="table"
                        tone="success"
                        label={`Duplicate ${s.title}`}
                        icon={<Copy />}
                        onClick={() => { store.duplicateSurvey(s.id); setPage(1); notify.success('Survey duplicated successfully'); }}
                      />
                      <IconButton variant="table" tone="danger" label={`Delete ${s.title}`} icon={<Trash2 />} onClick={() => setToDelete(s)} />
                    </div>
                  </li>
                );
              })}
            </ul>
            {shown.length > PAGE_SIZE && (
              <Pagination page={current} pageSize={PAGE_SIZE} total={shown.length} onPageChange={setPage} itemLabel="surveys" className="border-t border-border px-6 py-4" />
            )}
          </>
        )}
      </div>

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Delete survey?"
        description={<>Are you sure you want to delete “{toDelete?.title}”?</>}
        confirmLabel="Delete"
        onConfirm={() => {
          if (toDelete) store.deleteSurvey(toDelete.id);
          setToDelete(null);
          notify.success('Survey deleted successfully');
        }}
      />
    </div>
  );
}

function Meta({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="flex items-center gap-1 [&_svg]:size-4">
      <span aria-hidden className="contents">{icon}</span>
      {children}
    </span>
  );
}

function TemplateGrid({ templates }: { templates: Survey[] }) {
  const navigate = useNavigate();
  return (
    <div className="mt-5 space-y-5">
      <div className="rounded-xl border border-primary-border bg-primary-soft p-6">
        <h2 className="m-0 mb-1 text-base font-bold text-primary-strong">Survey Templates</h2>
        <p className="m-0 text-sm text-primary-strong">Create new surveys from pre-built templates or save your own templates for future use.</p>
      </div>
      <div className="rounded-xl border border-border bg-white shadow-xs">
        {templates.length === 0 ? (
          <EmptyState icon={ClipboardList} title="No templates found" description="Save a survey as template to get started" />
        ) : (
          <ul className="m-0 grid list-none grid-cols-1 gap-6 p-6 md:grid-cols-2 lg:grid-cols-3" aria-label="Templates">
            {templates.map((t) => (
              <li key={t.id} className="flex flex-col rounded-xl border border-primary-border bg-white p-6 transition-shadow hover:shadow-md">
                <div className="mb-3 flex items-start justify-between">
                  <span aria-hidden className="flex size-12 items-center justify-center rounded-lg bg-primary-soft">
                    <ClipboardList className="size-6 text-primary" />
                  </span>
                  <StatusBadge status="scheduled">Template</StatusBadge>
                </div>
                <h3 className="m-0 mb-2 text-base font-bold text-fg">{t.title}</h3>
                <p className="m-0 mb-4 line-clamp-2 text-sm text-fg-secondary">{t.description}</p>
                <p className="m-0 mb-4 mt-auto flex items-center gap-2 text-sm text-fg-secondary">
                  <ClipboardList aria-hidden className="size-4" />{t.totalQuestions} questions
                </p>
                <div className="flex items-center gap-2">
                  <Button className="flex-1" onClick={() => navigate(surveyPaths.create(t.id))} aria-label={`Use Template: ${t.title}`}>Use Template</Button>
                  <IconButton variant="outline" label={`Edit Template: ${t.title}`} icon={<PenLine />} onClick={() => navigate(surveyPaths.edit(t.id))} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
