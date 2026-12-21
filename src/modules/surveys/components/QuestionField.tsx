/**
 * One renderer for the 7 question types (DESIGN_AUDIT item 9), shared by Take Survey, My Response and the
 * builder. Source: TakeSurveyPage `renderQuestion` and SurveyResponsePage `renderAnswer`.
 */
import { useId, type ReactNode } from 'react';
import { Calendar, Check, CheckCircle2, Clock, Star } from 'lucide-react';
import { SelectInput, TextArea, TextInput } from '@/design-system/components';
import { cn } from '@/design-system/utils/cn';
import { ratingEndLabels } from '../domain/model';
import type { Answer, Question } from '../domain/types';

const longDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

/** Numbered question card: title, required mark, description, answered tick. */
export function QuestionCard({ question, index, answered, tone = 'primary', children }: {
  question: Question;
  index: number;
  answered: boolean;
  tone?: 'primary' | 'neutral';
  children: (ids: { titleId: string; descId?: string }) => ReactNode;
}) {
  const titleId = useId();
  const descId = useId();
  return (
    <section aria-labelledby={titleId} className="rounded-xl border border-border bg-white p-5 shadow-xs">
      <div className="mb-4 flex items-start gap-3">
        <span
          aria-hidden
          className={cn(
            'mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold',
            tone === 'primary' ? 'bg-primary-soft text-primary-strong' : 'bg-gray-100 text-fg-secondary',
          )}
        >
          {index + 1}
        </span>
        <div className="min-w-0 flex-1">
          <h2 id={titleId} className="m-0 text-sm font-semibold leading-snug text-fg">
            <span className="sr-only">Question {index + 1}: </span>
            {question.title}
            {question.required && <span aria-hidden className="ml-0.5 text-danger">*</span>}
            {question.required && <span className="sr-only"> (required)</span>}
          </h2>
          {question.description && <p id={descId} className="m-0 mt-0.5 text-xs text-fg-muted">{question.description}</p>}
        </div>
        {answered && <CheckCircle2 aria-label="Answered" role="img" className="mt-0.5 size-5 shrink-0 text-green-600" />}
      </div>
      <div className="pl-10">{children({ titleId, descId: question.description ? descId : undefined })}</div>
    </section>
  );
}

const optionRow = (selected: boolean) => cn(
  'flex cursor-pointer items-center gap-3 rounded-lg border-2 p-3.5 transition-colors',
  'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary has-[:focus-visible]:ring-offset-1',
  selected ? 'border-primary bg-primary-soft' : 'border-border bg-white hover:border-border-field',
);

/** The answer control for a question (TakeSurveyPage). */
export function AnswerInput({ question, value, onChange, titleId, descId }: {
  question: Question;
  value: Answer | undefined;
  onChange: (value: Answer) => void;
  titleId: string;
  descId?: string;
}) {
  const labelled = { 'aria-labelledby': titleId, 'aria-describedby': descId };
  switch (question.type) {
    case 'mcq-single':
      return (
        <div role="radiogroup" {...labelled} aria-required={question.required || undefined} className="space-y-2.5">
          {question.options?.map((option) => (
            <label key={option} className={optionRow(value === option)}>
              <input
                type="radio"
                name={question.id}
                value={option}
                checked={value === option}
                onChange={() => onChange(option)}
                className="size-4 accent-[var(--color-primary)]"
              />
              <span className="text-sm font-medium text-fg-body">{option}</span>
            </label>
          ))}
        </div>
      );
    case 'mcq-multiple': {
      const selected = Array.isArray(value) ? value : [];
      const toggle = (option: string) => onChange(selected.includes(option) ? selected.filter((o) => o !== option) : [...selected, option]);
      return (
        <div role="group" {...labelled} className="space-y-2.5">
          {question.options?.map((option) => (
            <label key={option} className={optionRow(selected.includes(option))}>
              <input
                type="checkbox"
                checked={selected.includes(option)}
                onChange={() => toggle(option)}
                className="size-4 rounded accent-[var(--color-primary)]"
              />
              <span className="text-sm font-medium text-fg-body">{option}</span>
            </label>
          ))}
        </div>
      );
    }
    case 'dropdown':
      return (
        <SelectInput
          {...labelled}
          aria-required={question.required || undefined}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onChange(e.target.value)}
          options={[{ value: '', label: 'Select an option...' }, ...(question.options ?? [])]}
        />
      );
    case 'rating':
      return <RatingInput question={question} value={typeof value === 'number' ? value : 0} onChange={onChange} titleId={titleId} descId={descId} />;
    case 'open-ended':
      return (
        <TextArea
          {...labelled}
          aria-required={question.required || undefined}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Type your answer here..."
          rows={4}
          className="resize-none"
        />
      );
    case 'date':
    case 'time':
      return (
        <TextInput
          {...labelled}
          aria-required={question.required || undefined}
          type={question.type}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onChange(e.target.value)}
          className="w-auto"
        />
      );
  }
}

/** Star scale as a native radio group: arrow keys move, the number is the label. */
function RatingInput({ question, value, onChange, titleId, descId }: {
  question: Question;
  value: number;
  onChange: (value: number) => void;
  titleId: string;
  descId?: string;
}) {
  const scale = question.ratingScale || 5;
  const ends = ratingEndLabels(question.description);
  return (
    <div className="space-y-3">
      <div role="radiogroup" aria-labelledby={titleId} aria-describedby={descId} aria-required={question.required || undefined} className="flex flex-wrap items-start gap-3">
        {Array.from({ length: scale }, (_, i) => i + 1).map((n) => (
          <label key={n} className="group flex cursor-pointer flex-col items-center gap-1.5 rounded-md p-0.5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary">
            <span className="text-xs font-medium text-fg-secondary">{n}</span>
            <input type="radio" name={question.id} value={n} checked={value === n} onChange={() => onChange(n)} className="sr-only" aria-label={`${n} of ${scale}`} />
            <Star aria-hidden className={cn('size-8 transition-colors', value >= n ? 'fill-amber-400 text-amber-500' : 'fill-none text-gray-300 group-hover:text-amber-300')} />
          </label>
        ))}
      </div>
      {ends && (
        <div aria-hidden className="flex justify-between text-xs text-fg-muted" style={{ width: `${scale * 44}px`, maxWidth: '100%' }}>
          <span>{ends[0]}</span>
          <span>{ends[1]}</span>
        </div>
      )}
    </div>
  );
}

/** Read-only answer (SurveyResponsePage). */
export function AnswerView({ question, answer }: { question: Question; answer: Answer | undefined }) {
  if (answer === undefined || answer === '' || (Array.isArray(answer) && answer.length === 0)) {
    return <p className="m-0 text-sm italic text-fg-muted">No response provided</p>;
  }
  switch (question.type) {
    case 'mcq-single':
    case 'mcq-multiple': {
      const chosen = Array.isArray(answer) ? answer : [String(answer)];
      return (
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {question.options?.map((option) => {
            const on = chosen.includes(option);
            return (
              <li
                key={option}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium',
                  on ? 'border-green-200 bg-green-50 text-green-800' : 'border-border bg-surface-page text-fg-muted',
                )}
              >
                {on && <Check aria-hidden className="size-3.5" />}
                {option}
                {on && <span className="sr-only"> (your answer)</span>}
              </li>
            );
          })}
        </ul>
      );
    }
    case 'rating': {
      const scale = question.ratingScale || 5;
      const n = Number(answer);
      return (
        <div className="flex items-center gap-4">
          <div aria-hidden className="flex items-center gap-1.5">
            {Array.from({ length: scale }, (_, i) => i + 1).map((star) => (
              <div key={star} className="flex flex-col items-center gap-1">
                <span className="text-xs text-fg-muted">{star}</span>
                <Star className={cn('size-7', n >= star ? 'fill-amber-400 text-amber-500' : 'fill-none text-gray-200')} />
              </div>
            ))}
          </div>
          <span className="ml-2 text-sm font-semibold text-fg-body">{n} / {scale}</span>
        </div>
      );
    }
    case 'dropdown':
      return <Pill tone="green" icon={<CheckCircle2 />}>{String(answer)}</Pill>;
    case 'open-ended':
      return (
        <div className="rounded-lg border border-border bg-surface-page px-4 py-3">
          <p className="m-0 whitespace-pre-wrap text-sm leading-relaxed text-fg-body">{String(answer)}</p>
        </div>
      );
    case 'date':
      return <Pill tone="blue" icon={<Calendar />}>{longDate(String(answer))}</Pill>;
    case 'time':
      return <Pill tone="blue" icon={<Clock />}>{String(answer)}</Pill>;
  }
}

function Pill({ tone, icon, children }: { tone: 'green' | 'blue'; icon: ReactNode; children: ReactNode }) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium [&_svg]:size-4 [&_svg]:shrink-0',
        tone === 'green' ? 'border-green-200 bg-green-50 text-green-800' : 'border-blue-200 bg-blue-50 text-blue-800',
      )}
    >
      <span aria-hidden className="contents">{icon}</span>
      {children}
    </div>
  );
}
