/** Take Survey (source: Survey User TakeSurveyPage). Answers, drafts and submissions are kept in the survey store. */
import { useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { AlertCircle, ClipboardList, Clock, RotateCcw, Save, Send } from 'lucide-react';
import { Button, Checkbox, ConfirmDialog, EmptyState, notify, PageHeader, ProgressRow } from '@/design-system/components';
import { AnswerInput, QuestionCard } from '../../components/QuestionField';
import { answeredCount, daysUntil, isAnswered, missingRequired, progressPercent } from '../../domain/model';
import { useSurveys } from '../../domain/store';
import type { Answer, Answers } from '../../domain/types';
import { surveyPaths } from '../../paths';

const shortDate = (d: string) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export default function TakeSurveyPage() {
  const { id } = useParams();
  const store = useSurveys();
  const survey = store.assignment(Number(id));
  const navigate = useNavigate();

  if (!survey) return <Unavailable title="Survey not found" description="This survey doesn't exist or is no longer assigned to you." />;
  if (survey.status === 'completed') return <Navigate to={surveyPaths.response(survey.id)} replace />;
  if (survey.status === 'expired') {
    return <Unavailable title="This survey has expired" description={`It was due on ${shortDate(survey.dueDate)} and can no longer be taken.`} />;
  }
  return <TakeSurvey key={survey.id} id={survey.id} onDone={() => navigate(surveyPaths.mySurveys)} />;
}

function Unavailable({ title, description }: { title: string; description: string }) {
  const navigate = useNavigate();
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader title="My Surveys" onBack={() => navigate(surveyPaths.mySurveys)} />
      <div className="rounded-xl border border-border bg-white">
        <EmptyState icon={ClipboardList} title={title} description={description}
          action={<Button variant="secondary" size="sm" onClick={() => navigate(surveyPaths.mySurveys)}>Back to My Surveys</Button>} />
      </div>
    </div>
  );
}

function TakeSurvey({ id, onDone }: { id: number; onDone: () => void }) {
  const store = useSurveys();
  const survey = store.assignment(id)!;
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<Answers>(survey.answers);
  const [showMissing, setShowMissing] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [revealIdentity, setRevealIdentity] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [openedAt] = useState(() => new Date().toISOString());
  const top = useRef<HTMLDivElement>(null);

  const questions = survey.questions;
  const total = questions.length;
  const answered = answeredCount(questions, answers);
  const progress = progressPercent(questions, answers);
  const remaining = total - answered;
  const days = daysUntil(survey.dueDate);
  const missing = new Set(missingRequired(questions, answers).map((q) => q.id));

  const setAnswer = (qid: string, value: Answer) => setAnswers((prev) => ({ ...prev, [qid]: value }));

  const saveDraft = () => {
    store.saveDraft(survey.id, answers);
    notify.success('Progress saved as draft');
  };

  const clearAll = () => {
    setAnswers({});
    setShowMissing(false);
    setConfirmClear(false);
    notify.success('All responses cleared');
    top.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const submit = () => {
    if (missing.size > 0) {
      setShowMissing(true);
      notify.error(`Please answer all required questions (${missing.size} remaining)`);
      // Move to the first unanswered required question.
      document.getElementById(`question-${[...missing][0]}`)?.querySelector<HTMLElement>('input, select, textarea')?.focus();
      return;
    }
    setSubmitting(true);
    store.submit(survey.id, answers, { revealIdentity, openedAt });
    notify.success('Survey submitted successfully!');
    setTimeout(onDone, 1500);
  };

  return (
    <div ref={top} className="mx-auto max-w-3xl scroll-mt-6 space-y-5">
      <PageHeader
        title={survey.title}
        onBack={() => navigate(surveyPaths.mySurveys)}
        breadcrumbs={[{ label: 'My Surveys', onClick: () => navigate(surveyPaths.mySurveys) }, { label: survey.title }]}
      />

      <div className="rounded-xl border border-border bg-white p-6 shadow-xs">
        <p className="m-0 mb-5 text-sm leading-relaxed text-fg-secondary">{survey.intro ?? survey.description}</p>
        <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-fg-secondary">
          <span className="flex items-center gap-1.5">
            <Clock aria-hidden className="size-3.5" />
            {days < 0 ? `${Math.abs(days)} days overdue` : `Due in ${days} days`}
            <span className="text-fg-muted">({shortDate(survey.dueDate)})</span>
          </span>
          <span className="flex items-center gap-1.5"><ClipboardList aria-hidden className="size-3.5" />{total} questions</span>
          <span className="flex items-center gap-1.5"><AlertCircle aria-hidden className="size-3.5" />{answered} of {total} answered</span>
        </div>
        <ProgressRow label="Progress" value={progress} trailing={`${progress}%`} size="md" />
      </div>

      <div className="space-y-4">
        {questions.map((q, i) => (
          <div key={q.id} id={`question-${q.id}`}>
            <QuestionCard question={q} index={i} answered={isAnswered(answers[q.id])}>
              {({ titleId, descId }) => (
                <>
                  <AnswerInput question={q} value={answers[q.id]} onChange={(v) => setAnswer(q.id, v)} titleId={titleId} descId={descId} />
                  {showMissing && missing.has(q.id) && (
                    <p role="alert" className="m-0 mt-2 flex items-center gap-1.5 text-xs text-danger">
                      <AlertCircle aria-hidden className="size-3.5" />This question is required
                    </p>
                  )}
                </>
              )}
            </QuestionCard>
          </div>
        ))}
      </div>

      <div className="space-y-4 rounded-xl border border-border bg-white p-5 shadow-xs">
        {survey.allowAnonymous && (
          <div className="border-b border-border pb-4">
            <Checkbox checked={revealIdentity} onChange={setRevealIdentity} label="Show my name with this response" />
            <p className="m-0 mt-1 pl-6 text-xs text-fg-muted">Responses are anonymous unless you choose to show your name.</p>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div aria-live="polite">
            <p className="m-0 text-sm font-semibold text-fg">
              {progress === 100 ? 'All questions answered — ready to submit!' : `${remaining} question${remaining !== 1 ? 's' : ''} remaining`}
            </p>
            <p className="m-0 mt-0.5 text-xs text-fg-muted">
              {progress === 100 ? 'Review your answers above before submitting.' : 'Complete all required questions before submitting.'}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <Button variant="secondary" leftIcon={<Save className="size-4" />} onClick={saveDraft} disabled={submitting}>Save Draft</Button>
            <Button
              variant="secondary"
              leftIcon={<RotateCcw className="size-4" />}
              disabled={submitting}
              onClick={() => (Object.keys(answers).length === 0 ? notify.info('No responses to clear') : setConfirmClear(true))}
            >
              Clear All
            </Button>
            <Button leftIcon={<Send className="size-4" />} onClick={submit} loading={submitting} loadingText="Submitting…">Submit Survey</Button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmClear}
        onOpenChange={setConfirmClear}
        title="Clear all responses?"
        description="This cannot be undone."
        confirmLabel="Clear All"
        tone="warning"
        onConfirm={clearAll}
      />
    </div>
  );
}
