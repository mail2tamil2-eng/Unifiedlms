/** Builder card for one question (source: SurveyBuilderPage `renderQuestionEditor`). */
import { useId } from 'react';
import { Calendar, CheckSquare, ChevronDown, Clock, FileText, Plus, Star, Trash2, type LucideIcon } from 'lucide-react';
import { Checkbox, IconButton, SelectInput, TextArea, TextInput } from '@/design-system/components';
import { hasOptions, QUESTION_TYPES } from '../domain/model';
import type { Question, QuestionType } from '../domain/types';

export const QUESTION_ICONS: Record<QuestionType, LucideIcon> = {
  'mcq-single': CheckSquare,
  'mcq-multiple': CheckSquare,
  dropdown: ChevronDown,
  rating: Star,
  'open-ended': FileText,
  date: Calendar,
  time: Clock,
};

export function QuestionEditor({ question, index, onChange, onDelete }: {
  question: Question;
  index: number;
  onChange: (updates: Partial<Question>) => void;
  onDelete: () => void;
}) {
  const headingId = useId();
  const Icon = QUESTION_ICONS[question.type];
  const typeLabel = QUESTION_TYPES.find((t) => t.type === question.type)?.label ?? '';
  const n = index + 1;
  const options = question.options ?? [];
  const setOption = (i: number, value: string) => onChange({ options: options.map((o, j) => (j === i ? value : o)) });

  return (
    <section aria-labelledby={headingId} className="rounded-xl border border-border bg-white p-6 shadow-xs">
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1 space-y-4">
          <div className="flex items-center gap-3">
            <Icon aria-hidden className="size-5 shrink-0 text-fg-secondary" />
            <h3 id={headingId} className="m-0 text-xs font-semibold uppercase tracking-wide text-fg-muted">
              Question {n} · {typeLabel}
            </h3>
          </div>
          <TextInput
            aria-label={`Question ${n} title`}
            value={question.title}
            onChange={(e) => onChange({ title: e.target.value })}
            placeholder="Enter your question"
            className="text-base font-medium"
          />
          <TextInput
            aria-label={`Question ${n} description`}
            value={question.description ?? ''}
            onChange={(e) => onChange({ description: e.target.value })}
            placeholder="Add description (optional)"
          />

          {hasOptions(question.type) && (
            <fieldset className="m-0 min-w-0 space-y-2 border-0 p-0">
              <legend className="sr-only">Question {n} options</legend>
              {options.map((option, i) => (
                <div key={i} className="flex items-center gap-2">
                  {question.type === 'dropdown' ? (
                    <span aria-hidden className="w-5 text-sm text-fg-muted">{i + 1}.</span>
                  ) : (
                    <span aria-hidden className={`size-5 shrink-0 border-2 border-border-field ${question.type === 'mcq-single' ? 'rounded-full' : 'rounded'}`} />
                  )}
                  <TextInput aria-label={`Option ${i + 1}`} value={option} onChange={(e) => setOption(i, e.target.value)} className="flex-1" />
                  {options.length > 2 && (
                    <IconButton variant="table" tone="danger" label={`Delete option ${i + 1}`} icon={<Trash2 />} onClick={() => onChange({ options: options.filter((_, j) => j !== i) })} />
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => onChange({ options: [...options, `Option ${options.length + 1}`] })}
                className="inline-flex items-center gap-1 rounded text-sm font-semibold text-primary hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Plus aria-hidden className="size-4" />Add Option
              </button>
            </fieldset>
          )}

          {question.type === 'rating' && (
            <div>
              <label className="mb-2 block text-[13px] font-semibold text-fg-body">
                Rating Scale
                <div className="mt-2 w-40 font-normal">
                  <SelectInput
                    value={String(question.ratingScale ?? 5)}
                    onChange={(e) => onChange({ ratingScale: Number(e.target.value) })}
                    options={[{ value: '3', label: '1 to 3' }, { value: '5', label: '1 to 5' }, { value: '10', label: '1 to 10' }]}
                  />
                </div>
              </label>
              <div aria-hidden className="mt-3 flex flex-wrap gap-2">
                {Array.from({ length: question.ratingScale ?? 5 }, (_, i) => (
                  <div key={i} className="flex flex-col items-center">
                    <Star className="size-6 fill-amber-400 text-amber-500" />
                    <span className="mt-1 text-xs text-fg-muted">{i + 1}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Previews of what the respondent fills in (disabled, as in the source). */}
          {question.type === 'open-ended' && <TextArea disabled aria-label="Answer preview" placeholder="Respondent will type their answer here..." rows={4} className="resize-none" />}
          {question.type === 'date' && <TextInput disabled aria-label="Answer preview" type="date" className="w-auto" />}
          {question.type === 'time' && <TextInput disabled aria-label="Answer preview" type="time" className="w-auto" />}

          <div className="border-t border-border pt-4">
            <Checkbox checked={question.required} onChange={(required) => onChange({ required })} label="Required" />
          </div>
        </div>
        <IconButton variant="table" tone="danger" label={`Delete question ${n}`} icon={<Trash2 />} onClick={onDelete} />
      </div>
    </section>
  );
}
