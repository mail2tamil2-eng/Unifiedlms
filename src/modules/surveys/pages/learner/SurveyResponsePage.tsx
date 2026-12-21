/** My Response (source: Survey User SurveyResponsePage). Shows the answers kept for the completed survey. */
import type { ReactNode } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { Calendar, CheckCircle2, ClipboardList, Clock, Download, EyeOff, UserRound } from 'lucide-react';
import { Button, EmptyState, PageHeader, StatusBadge } from '@/design-system/components';
import { cn } from '@/design-system/utils/cn';
import { AnswerView, QuestionCard } from '../../components/QuestionField';
import { answeredCount, assignmentQuestionCount, isAnswered } from '../../domain/model';
import { useSurveys } from '../../domain/store';
import { surveyPaths } from '../../paths';

const longDate = (d: string) => new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

export default function SurveyResponsePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const survey = useSurveys().assignment(Number(id));
  const back = () => navigate(surveyPaths.mySurveys);

  if (survey && (survey.status === 'yet_to_start' || survey.status === 'pending')) return <Navigate to={surveyPaths.take(survey.id)} replace />;
  if (!survey || survey.status !== 'completed') {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <PageHeader title="My Response" onBack={back} />
        <div className="rounded-xl border border-border bg-white">
          <EmptyState icon={ClipboardList} title="No response to show" description="You haven't submitted this survey."
            action={<Button variant="secondary" size="sm" onClick={back}>Back to My Surveys</Button>} />
        </div>
      </div>
    );
  }

  const submitted = survey.completedDate ?? survey.dueDate;
  const answered = answeredCount(survey.questions, survey.answers);

  return (
    <div className="mx-auto max-w-3xl space-y-6 print:max-w-none">
      <PageHeader
        title={survey.title}
        onBack={back}
        breadcrumbs={[{ label: 'My Surveys', onClick: back }, { label: survey.title, onClick: back }, { label: 'My Response' }]}
        actions={
          <span className="print:hidden">
            <Button variant="secondary" leftIcon={<Download className="size-4" />} onClick={() => window.print()}>Export PDF</Button>
          </span>
        }
      />

      <div className="rounded-xl border border-border bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-start justify-between gap-4">
          <p className="m-0 flex-1 text-sm leading-relaxed text-fg-secondary">{survey.intro ?? survey.description}</p>
          <StatusBadge status="completed" icon={<CheckCircle2 aria-hidden />} />
        </div>
        <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-3">
          <Stat icon={<Calendar />} tone="bg-green-50 text-green-700" label="Submitted on" value={longDate(submitted)} />
          <Stat icon={<ClipboardList />} tone="bg-blue-50 text-blue-700" label="Questions answered" value={`${answered} / ${assignmentQuestionCount(survey)}`} />
          <Stat icon={<Clock />} tone="bg-orange-50 text-orange-700" label="Time taken" value={survey.completedIn ?? '—'} />
        </div>
        {survey.revealedIdentity !== undefined && (
          <p className="m-0 mt-4 flex items-center gap-1.5 border-t border-border pt-4 text-xs text-fg-secondary">
            {survey.revealedIdentity ? <UserRound aria-hidden className="size-3.5" /> : <EyeOff aria-hidden className="size-3.5" />}
            {survey.revealedIdentity ? 'Submitted with your name' : 'Submitted anonymously'}
          </p>
        )}
      </div>

      <div className="space-y-4">
        {survey.questions.map((q, i) => (
          <div key={q.id} className="break-inside-avoid">
            <QuestionCard question={q} index={i} answered={isAnswered(survey.answers[q.id])} tone="neutral">
              {() => <AnswerView question={q} answer={survey.answers[q.id]} />}
            </QuestionCard>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-4 rounded-xl border border-green-200 bg-green-50 p-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-green-100">
          <CheckCircle2 aria-hidden className="size-5 text-green-700" />
        </span>
        <div>
          <p className="m-0 text-sm font-semibold text-green-900">Survey completed successfully</p>
          <p className="m-0 mt-0.5 text-xs text-green-800">You submitted this survey on {longDate(submitted)}. Thank you for your feedback!</p>
        </div>
      </div>
    </div>
  );
}

function Stat({ icon, tone, label, value }: { icon: ReactNode; tone: string; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span aria-hidden className={cn('flex size-8 shrink-0 items-center justify-center rounded-lg [&_svg]:size-4', tone)}>{icon}</span>
      <div>
        <p className="m-0 text-xs text-fg-muted">{label}</p>
        <p className="m-0 text-xs font-semibold text-fg-body">{value}</p>
      </div>
    </div>
  );
}
