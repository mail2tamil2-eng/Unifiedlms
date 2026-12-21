/**
 * Survey Details (source: Survey Admin SurveyDetailsPage). Shows the chosen survey's own title, dates and
 * counts (D-28); the respondent rows and analysis are the source's sample responses.
 */
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { BarChart3, CalendarDays, ClipboardList, Download, TrendingUp, Users } from 'lucide-react';
import {
  Avatar, Button, DataTable, EmptyState, notify, PageHeader, Pagination, ProgressRow, SearchBar, Tabs, type Column,
} from '@/design-system/components';
import { cn } from '@/design-system/utils/cn';
import { SurveyStatusBadge } from '../../components/StatusBadges';
import { csvFileName, responseRate, responsesCsv } from '../../domain/model';
import { AGGREGATES, RESPONDENTS } from '../../domain/seed';
import { useSurveys } from '../../domain/store';
import type { AggregateData, RespondentResponse } from '../../domain/types';
import { surveyPaths } from '../../paths';

const PAGE_SIZE = 5;
const tableDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
const periodDate = (d: string) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

function download(fileName: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

export default function SurveyDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const survey = useSurveys().survey(Number(id));
  const back = () => navigate(surveyPaths.list);

  if (!survey) {
    return (
      <div className="mx-auto max-w-[1280px] space-y-5">
        <PageHeader title="Survey Management" onBack={back} />
        <div className="rounded-xl border border-border bg-white">
          <EmptyState icon={ClipboardList} title="Survey not found" description="It may have been deleted."
            action={<Button variant="secondary" size="sm" onClick={back}>Back to Survey Management</Button>} />
        </div>
      </div>
    );
  }

  // Sample responses only belong to surveys that have responses.
  const respondents = survey.totalResponses > 0 ? RESPONDENTS : [];
  const rate = responseRate(survey);
  const stats = [
    { label: 'Total Responses', value: String(survey.totalResponses), sub: `of ${survey.targetResponses} target`, icon: <Users />, tone: 'bg-blue-50 text-blue-700' },
    { label: 'Response Rate', value: rate === null ? '—' : `${rate}%`, icon: <TrendingUp />, tone: 'bg-green-50 text-green-700', progress: rate },
    { label: 'Total Questions', value: String(survey.totalQuestions), sub: 'Survey questions', icon: <BarChart3 />, tone: 'bg-violet-50 text-violet-700' },
    {
      label: 'Survey Period',
      value: survey.startDate && survey.endDate ? `${periodDate(survey.startDate)} – ${periodDate(survey.endDate)}` : 'Not set',
      sub: survey.reminderDays ? `Reminder: ${survey.reminderDays} days before` : undefined,
      icon: <CalendarDays />,
      tone: 'bg-orange-50 text-orange-700',
    },
  ];

  const exportAll = () => {
    download(csvFileName(survey.title), responsesCsv(respondents));
    notify.success('Exported successfully');
  };

  return (
    <div className="mx-auto max-w-[1280px] space-y-6">
      <div className="space-y-3">
      <PageHeader
        title={survey.title}
        badge={<SurveyStatusBadge status={survey.status} />}
        onBack={back}
        breadcrumbs={[{ label: 'Survey Management', onClick: back }, { label: survey.title }]}
        actions={<Button leftIcon={<Download className="size-4" />} onClick={exportAll} disabled={respondents.length === 0}>Export Results</Button>}
      />
      {survey.description && <p className="m-0 text-sm text-fg-secondary">{survey.description}</p>}
      </div>

      <ul className="m-0 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-2 lg:grid-cols-4" aria-label="Summary">
        {stats.map((s) => (
          <li key={s.label} className="rounded-xl border border-border bg-white p-6 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="m-0 text-sm text-fg-secondary">{s.label}</p>
                <p className={cn('m-0 mt-1 font-bold text-fg', s.value.length > 8 ? 'text-lg leading-8' : 'text-2xl')}>{s.value}</p>
                {s.progress !== undefined && s.progress !== null && (
                  <ProgressRow label="Response rate" hideLabel value={Math.min(s.progress, 100)} color="var(--color-chart-green)" className="mt-2" />
                )}
                {s.sub && <p className="m-0 mt-1 text-xs text-fg-muted">{s.sub}</p>}
              </div>
              <span aria-hidden className={cn('flex size-12 shrink-0 items-center justify-center rounded-lg [&_svg]:size-6', s.tone)}>{s.icon}</span>
            </div>
          </li>
        ))}
      </ul>

      <Tabs
        aria-label="Survey results"
        variant="pills"
        defaultValue="analysis"
        items={[
          { value: 'analysis', label: 'Response Analysis', content: <Analysis data={respondents.length ? AGGREGATES : []} /> },
          { value: 'responses', label: 'Individual Responses', content: <Responses respondents={respondents} title={survey.title} /> },
        ]}
      />
    </div>
  );
}

const NoResponses = () => (
  <EmptyState icon={BarChart3} title="No responses yet" description="Results appear here once learners respond to this survey." />
);

function Analysis({ data }: { data: AggregateData[] }) {
  return (
    <section aria-labelledby="analysis-heading" className="mt-5 rounded-xl border border-border bg-white p-6">
      <h2 id="analysis-heading" className="m-0 mb-6 text-lg font-bold text-fg">Response Analysis</h2>
      {data.length === 0 ? <NoResponses /> : (
        <div className="space-y-8">
          {data.map((d, i) => (
            <div key={d.questionId} className="border-b border-border pb-6 last:border-0 last:pb-0">
              <h3 className="m-0 mb-4 text-sm font-semibold text-fg">{i + 1}. {d.questionText}</h3>
              <div className="space-y-3">
                {Object.entries(d.responses).map(([option, count]) => {
                  const pct = Math.round((count / d.totalResponses) * 100);
                  const label = d.questionType === 'rating' ? `${option} Star` : option;
                  return (
                    <ProgressRow
                      key={option}
                      label={label}
                      value={pct}
                      size="md"
                      color={d.questionType === 'rating' ? 'var(--color-chart-amber)' : 'var(--color-chart-blue)'}
                      trailing={<span className="tabular-nums">{count} · {pct}%</span>}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function Responses({ respondents, title }: { respondents: RespondentResponse[]; title: string }) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const q = search.toLowerCase();
  const filtered = respondents.filter(
    (r) => !q || (r.respondentName ?? r.anonymousId).toLowerCase().includes(q) || r.answers.some((a) => a.response.toLowerCase().includes(q)),
  );
  const questions = respondents[0]?.answers.map((a) => a.question) ?? [];
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  if (respondents.length === 0) {
    return <div className="mt-5 rounded-xl border border-border bg-white"><NoResponses /></div>;
  }

  const columns: Column<RespondentResponse>[] = [
    {
      key: 'respondent',
      header: 'Respondent',
      width: 220,
      cell: (r) => (
        <div className="flex min-w-0 items-center gap-2.5">
          {r.respondentName ? <Avatar name={r.respondentName} tone="blue" size="sm" /> : (
            <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gray-200 text-xs font-bold text-fg-secondary">?</span>
          )}
          <div className="min-w-0">
            <p className={cn('m-0 truncate text-sm font-semibold', r.respondentName ? 'text-primary-strong' : 'italic text-fg-secondary')}>{r.respondentName ?? r.anonymousId}</p>
            <p className="m-0 text-xs text-fg-muted">{r.respondentName ? 'Revealed identity' : 'Anonymous'}</p>
          </div>
        </div>
      ),
    },
    { key: 'date', header: 'Date', width: 160, cell: (r) => <span className="whitespace-nowrap">{tableDate(r.submittedAt)}</span> },
    ...questions.map((question, i): Column<RespondentResponse> => ({
      key: `q${i}`,
      header: question,
      width: 160,
      cell: (r) => <span className="line-clamp-2">{r.answers.find((a) => a.question === question)?.response ?? '—'}</span>,
    })),
  ];

  return (
    <div className="mt-5">
      <DataTable
        caption={`Individual responses to ${title}`}
        columns={columns}
        rows={rows}
        rowKey={(r) => r.id}
        title="Individual Responses"
        toolbar={
          <>
            <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search respondent..." label="Search respondent" size="sm" className="w-56" />
            <Button
              size="sm"
              leftIcon={<Download className="size-4" />}
              onClick={() => { download(csvFileName(title), responsesCsv(filtered)); notify.success('CSV downloaded'); }}
            >
              Download CSV
            </Button>
          </>
        }
        empty={<p className="m-0 py-6 text-center text-sm text-fg-muted">No responses match your search.</p>}
        footer={filtered.length > 0 ? <Pagination page={current} pageSize={PAGE_SIZE} total={filtered.length} onPageChange={setPage} itemLabel="responses" /> : undefined}
      />
    </div>
  );
}
