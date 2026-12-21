/**
 * Create / Edit Survey (source: Survey Admin SurveyBuilderPage, two steps: Settings, Questions).
 * Edit loads the saved survey, `?template=<id>` loads a template's questions, and "Save as template"
 * also adds the survey to Templates (D-28).
 */
import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { ArrowLeft, ArrowRight, ClipboardList, FileText, Info, Plus, Save, Send } from 'lucide-react';
import {
  Button, Checkbox, DropdownMenu, EmptyState, FormField, Modal, notify, PageHeader, SectionCard, SelectInput, StatusBadge, TextArea, TextInput,
} from '@/design-system/components';
import { AudiencePicker } from '../../components/AudiencePicker';
import { QUESTION_ICONS, QuestionEditor } from '../../components/QuestionEditor';
import {
  audienceChips, audienceSize, EMPTY_AUDIENCE, hasAudience, isoDay, newQuestion, publishKind, QUESTION_TYPES, SAVE_MESSAGE, saveError,
  settingsErrors, type SaveKind,
} from '../../domain/model';
import { BUILDER_TEMPLATES, LEARNERS } from '../../domain/seed';
import { useSurveys } from '../../domain/store';
import type { Question, QuestionType, Survey } from '../../domain/types';
import { surveyPaths } from '../../paths';

export default function SurveyBuilderPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const store = useSurveys();
  const navigate = useNavigate();
  const editing = id ? store.survey(Number(id)) : undefined;
  const templateId = Number(params.get('template')) || undefined;
  const template = templateId ? store.survey(templateId) : undefined;

  if (id && !editing) {
    return (
      <div className="mx-auto max-w-[1280px] space-y-5">
        <PageHeader title="Edit Survey" onBack={() => navigate(surveyPaths.list)} />
        <div className="rounded-xl border border-border bg-white">
          <EmptyState icon={ClipboardList} title="Survey not found" description="It may have been deleted."
            action={<Button variant="secondary" size="sm" onClick={() => navigate(surveyPaths.list)}>Back to Survey Management</Button>} />
        </div>
      </div>
    );
  }
  return <Builder key={`${id ?? 'new'}-${templateId ?? ''}`} editing={editing} template={template} />;
}

let questionSeq = 0;
const questionId = () => `q-${Date.now()}-${++questionSeq}`;
/** Fresh ids so a loaded template's questions never share ids with another survey's. */
const copyQuestions = (qs: Question[]) => qs.map((q) => ({ ...q, id: questionId(), options: q.options ? [...q.options] : undefined }));

function Builder({ editing, template }: { editing?: Survey; template?: Survey }) {
  const navigate = useNavigate();
  const store = useSurveys();
  const base = editing ?? template;

  const [step, setStep] = useState<'settings' | 'questions'>('settings');
  const [title, setTitle] = useState(base?.title ?? '');
  const [description, setDescription] = useState(base?.description ?? '');
  const [questions, setQuestions] = useState<Question[]>(() => (editing ? editing.questions ?? [] : copyQuestions(template?.questions ?? [])));
  const [startDate, setStartDate] = useState(editing?.startDate ?? '');
  const [startTime, setStartTime] = useState(editing?.startTime ?? '09:00');
  const [endDate, setEndDate] = useState(editing?.endDate ?? '');
  const [endTime, setEndTime] = useState(editing?.endTime ?? '18:00');
  const [audience, setAudience] = useState(editing?.audience ?? EMPTY_AUDIENCE);
  const [excluded, setExcluded] = useState<string[]>(editing?.excludedLearners ?? []);
  const [reminderDays, setReminderDays] = useState(editing?.reminderDays ?? 3);
  const [allowAnonymous, setAllowAnonymous] = useState(editing?.allowAnonymous ?? true);
  const [saveAsTemplate, setSaveAsTemplate] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [typeModal, setTypeModal] = useState(false);
  const [templateModal, setTemplateModal] = useState(false);
  const [loadedTemplate, setLoadedTemplate] = useState<string | null>(null);

  const heading = editing ? 'Edit Survey' : 'Create New Survey';
  /** Sample surveys from the source carry only a question count. */
  const missingSampleQuestions = editing && !editing.questions && editing.totalQuestions > 0;
  const kind = publishKind(startDate ? `${startDate}T${startTime || '00:00'}` : '');

  const scrollTop = () => document.getElementById('main')?.scrollTo({ top: 0, behavior: 'smooth' });

  const next = () => {
    const e = settingsErrors({ title, startDate, endDate });
    setErrors(e);
    if (Object.keys(e).length > 0) {
      document.querySelector<HTMLElement>(`[data-field="${Object.keys(e)[0]}"]`)?.focus();
      return;
    }
    setStep('questions');
    scrollTop();
  };

  const save = (k: SaveKind) => {
    const error = saveError(k, { title, startDate, endDate, questions });
    if (error) {
      notify.error(error);
      return;
    }
    const chosen = hasAudience(audience);
    const survey: Survey = {
      ...(editing ?? {
        id: 0, totalResponses: 0, targetResponses: 0, targetAudience: 'Not Set', createdBy: 'Admin User', createdDate: isoDay(), isTemplate: false,
      }),
      title: title.trim(),
      description,
      status: k,
      totalQuestions: questions.length || (editing && !editing.questions ? editing.totalQuestions : 0),
      targetAudience: chosen ? (audience.all ? 'All Learners' : audienceChips(audience).join(', ')) : editing?.targetAudience ?? 'Not Set',
      targetResponses: chosen ? audienceSize(audience, excluded, LEARNERS) : editing?.targetResponses ?? 0,
      startDate,
      endDate,
      startTime,
      endTime,
      reminderDays,
      allowAnonymous,
      audience,
      excludedLearners: excluded,
      ...(questions.length > 0 || editing?.questions ? { questions } : {}),
    };
    store.saveSurvey(survey);
    if (saveAsTemplate) {
      store.saveSurvey({
        ...survey, id: 0, status: 'draft', isTemplate: true, totalResponses: 0, targetResponses: 0, targetAudience: 'Not Set',
        startDate: '', endDate: '', createdDate: isoDay(), questions: copyQuestions(questions),
      });
    }
    notify.success(SAVE_MESSAGE[k], saveAsTemplate ? { description: 'Also saved to Templates.' } : undefined);
    navigate(surveyPaths.list);
  };

  const addQuestion = (type: QuestionType) => {
    setQuestions((qs) => [newQuestion(type, questionId()), ...qs]);
    setTypeModal(false);
  };

  const loadTemplate = (t: (typeof BUILDER_TEMPLATES)[number]) => {
    setQuestions(copyQuestions(t.questions));
    setTitle(t.title);
    setDescription(t.surveyDescription);
    setLoadedTemplate(t.id);
    setTemplateModal(false);
    notify.success(`${t.name} loaded`);
  };

  return (
    <div className="mx-auto max-w-[1280px] space-y-6">
      <PageHeader
        title={heading}
        badge={<StatusBadge status="step">{step === 'settings' ? 'Step 1 of 2 · Settings' : 'Step 2 of 2 · Questions'}</StatusBadge>}
        onBack={() => navigate(surveyPaths.list)}
        breadcrumbs={[{ label: 'Survey Management', onClick: () => navigate(surveyPaths.list) }, { label: heading }]}
      />

      {template && !editing && step === 'settings' && (
        <p className="m-0 flex items-center gap-2 rounded-lg border border-primary-border bg-primary-soft px-4 py-3 text-sm text-primary-strong">
          <Info aria-hidden className="size-4 shrink-0" />Started from the template “{template.title}” ({template.totalQuestions} questions).
        </p>
      )}

      {step === 'settings' ? (
        <>
          <SectionCard title="Survey Information">
            <div className="space-y-4">
              <FormField label="Survey Title" required error={errors.surveyTitle}>
                {({ id, describedBy, invalid }) => (
                  <TextInput id={id} data-field="surveyTitle" aria-describedby={describedBy} invalid={invalid} value={title}
                    onChange={(e) => { setTitle(e.target.value); setErrors((p) => ({ ...p, surveyTitle: '' })); }}
                    placeholder="e.g., Training Need Analysis - Q2 2026" />
                )}
              </FormField>
              <FormField label="Description">
                {({ id }) => <TextArea id={id} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Brief description of the survey purpose..." rows={3} className="resize-none" />}
              </FormField>
            </div>
          </SectionCard>

          <SectionCard title="Schedule">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField label="Start Date & Time" required error={errors.startDate}>
                {({ id, describedBy, invalid }) => (
                  <div className="flex gap-2">
                    <TextInput id={id} data-field="startDate" type="date" aria-describedby={describedBy} invalid={invalid} value={startDate}
                      onChange={(e) => { setStartDate(e.target.value); setErrors((p) => ({ ...p, startDate: '' })); }} className="flex-1" />
                    <TextInput type="time" aria-label="Start time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="w-32" />
                  </div>
                )}
              </FormField>
              <FormField label="End Date & Time" required error={errors.endDate}>
                {({ id, describedBy, invalid }) => (
                  <div className="flex gap-2">
                    <TextInput id={id} data-field="endDate" type="date" aria-describedby={describedBy} invalid={invalid} value={endDate}
                      onChange={(e) => { setEndDate(e.target.value); setErrors((p) => ({ ...p, endDate: '' })); }} className="flex-1" />
                    <TextInput type="time" aria-label="End time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="w-32" />
                  </div>
                )}
              </FormField>
            </div>
          </SectionCard>

          <SectionCard title="Target Audience">
            <AudiencePicker audience={audience} onAudience={setAudience} excluded={excluded} onExcluded={setExcluded} />
          </SectionCard>

          <SectionCard title="Reminders">
            <div className="space-y-4">
              <FormField label="Send reminder (days before deadline)" hint="Automated reminders will be sent to non-respondents">
                {({ id, describedBy }) => (
                  <SelectInput id={id} aria-describedby={describedBy} value={String(reminderDays)} onChange={(e) => setReminderDays(Number(e.target.value))}
                    options={Array.from({ length: 10 }, (_, i) => ({ value: String(i + 1), label: `${i + 1} ${i === 0 ? 'day' : 'days'} before` }))} />
                )}
              </FormField>
              <div className={`rounded-xl border p-4 ${allowAnonymous ? 'border-primary-border bg-primary-soft' : 'border-border bg-surface-page'}`}>
                <Checkbox checked={allowAnonymous} onChange={setAllowAnonymous} label="Allow Anonymous Responses" />
                <p className="m-0 mt-1 pl-6 text-xs leading-relaxed text-fg-secondary">
                  Responses are anonymous by default. Respondents can choose to reveal their identity when submitting the survey.
                </p>
              </div>
            </div>
          </SectionCard>

          <div className="flex justify-end gap-3">
            <Button variant="secondary" leftIcon={<Save className="size-4" />} onClick={() => save('draft')}>Save as Draft</Button>
            <Button rightIcon={<ArrowRight className="size-4" />} onClick={next}>Next: Add Questions</Button>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <h2 className="m-0 text-lg font-bold text-fg">Questions</h2>
            <DropdownMenu
              trigger={<Button leftIcon={<Plus className="size-4" />}>Add Question</Button>}
              items={[
                { label: 'Add Question', icon: <Plus />, onSelect: () => setTypeModal(true) },
                { type: 'separator' },
                { label: 'Select from Template', icon: <FileText />, onSelect: () => setTemplateModal(true) },
              ]}
            />
          </div>

          {missingSampleQuestions && (
            <p className="m-0 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <Info aria-hidden className="size-4 shrink-0" />
              This sample survey lists {editing.totalQuestions} questions, but the prototype data has none of them. Add questions before publishing.
            </p>
          )}

          {questions.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-primary-border bg-white">
              <EmptyState icon={ClipboardList} title="No questions yet"
                description="Start building your survey by adding your first question, or load a ready-made template to get going faster." />
            </div>
          ) : (
            <div className="space-y-4">
              {questions.map((q, i) => (
                <QuestionEditor
                  key={q.id}
                  question={q}
                  index={i}
                  onChange={(u) => setQuestions((qs) => qs.map((x) => (x.id === q.id ? { ...x, ...u } : x)))}
                  onDelete={() => setQuestions((qs) => qs.filter((x) => x.id !== q.id))}
                />
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 py-2">
            <dl className="m-0 flex items-center gap-6 rounded-xl border border-primary-border bg-primary-soft px-6 py-3.5" aria-live="polite">
              <div className="flex items-center gap-2"><dt className="text-sm text-primary-strong">Total Questions:</dt><dd className="m-0 text-lg font-bold text-primary-strong">{questions.length}</dd></div>
              <div className="flex items-center gap-2"><dt className="text-sm text-primary-strong">Required:</dt><dd className="m-0 text-lg font-bold text-primary-strong">{questions.filter((q) => q.required).length}</dd></div>
            </dl>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="ghost" leftIcon={<ArrowLeft className="size-4" />} onClick={() => { setStep('settings'); scrollTop(); }}>Back to Settings</Button>
              <Checkbox checked={saveAsTemplate} onChange={setSaveAsTemplate} label="Save as template" />
              <Button variant="secondary" leftIcon={<Save className="size-4" />} onClick={() => save('draft')}>Save as Draft</Button>
              <Button leftIcon={<Send className="size-4" />} onClick={() => save(kind)}>{kind === 'scheduled' ? 'Schedule Survey' : 'Publish Survey'}</Button>
            </div>
          </div>

          <Modal open={typeModal} onOpenChange={setTypeModal} title="Choose Question Type" description="Select the type of question to add">
            <ul className="m-0 -mx-2 list-none p-0">
              {QUESTION_TYPES.map((t) => {
                const Icon = QUESTION_ICONS[t.type];
                return (
                  <li key={t.type}>
                    <button type="button" onClick={() => addQuestion(t.type)}
                      className="group flex w-full items-center gap-4 rounded-lg px-3 py-3 text-left hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                      <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-muted group-hover:bg-white"><Icon className="size-5 text-fg-secondary" /></span>
                      <span>
                        <span className="block text-sm font-semibold text-fg">{t.label}</span>
                        <span className="block text-xs text-fg-muted">{t.description}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Modal>

          <Modal open={templateModal} onOpenChange={setTemplateModal} title="Select a Template" description="Load a pre-built set of questions">
            <ul className="m-0 -mx-2 list-none p-0">
              {BUILDER_TEMPLATES.map((t) => (
                <li key={t.id}>
                  <button type="button" onClick={() => loadTemplate(t)} aria-current={loadedTemplate === t.id || undefined}
                    className="group flex w-full items-center gap-4 rounded-lg px-3 py-3 text-left hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary aria-[current]:bg-primary-soft">
                    <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-muted group-hover:bg-white"><FileText className="size-5 text-fg-secondary" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-fg">{t.name}</span>
                      <span className="block text-xs text-fg-muted">{t.description}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="m-0 mt-3 text-xs text-fg-muted">Loading a template replaces the questions, title and description.</p>
          </Modal>
        </>
      )}
    </div>
  );
}
