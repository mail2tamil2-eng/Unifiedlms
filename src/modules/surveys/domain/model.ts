/**
 * Pure survey rules, lifted from the source pages so both halves and the unit tests share them.
 * Messages are the source's own wording.
 */
import type { Answer, Answers, Assignment, Audience, Learner, Question, QuestionType, RespondentResponse, Survey } from './types.ts';

export const QUESTION_TYPES: { type: QuestionType; label: string; description: string }[] = [
  { type: 'mcq-single', label: 'Multiple Choice (Single)', description: 'Single selection' },
  { type: 'mcq-multiple', label: 'Multiple Choice (Multiple)', description: 'Multiple selections' },
  { type: 'dropdown', label: 'Dropdown', description: 'Select from dropdown' },
  { type: 'rating', label: 'Rating Scale', description: '1-5 or custom scale' },
  { type: 'open-ended', label: 'Open-ended', description: 'Text response' },
  { type: 'date', label: 'Date Picker', description: 'Select a date' },
  { type: 'time', label: 'Time Picker', description: 'Select a time' },
];

export const hasOptions = (type: QuestionType) => type === 'mcq-single' || type === 'mcq-multiple' || type === 'dropdown';

/** A new blank question, as the builder's `addQuestion` makes it. */
export function newQuestion(type: QuestionType, id: string): Question {
  return {
    id,
    type,
    title: '',
    required: false,
    options: hasOptions(type) ? ['Option 1', 'Option 2'] : undefined,
    ratingScale: type === 'rating' ? 5 : undefined,
  };
}

/* ── Answers ───────────────────────────────────────────────────────────── */

export function isAnswered(answer: Answer | undefined): boolean {
  if (answer === undefined || answer === '') return false;
  return !(Array.isArray(answer) && answer.length === 0);
}

export const answeredCount = (questions: Question[], answers: Answers) =>
  questions.filter((q) => isAnswered(answers[q.id])).length;

export const missingRequired = (questions: Question[], answers: Answers) =>
  questions.filter((q) => q.required && !isAnswered(answers[q.id]));

export const progressPercent = (questions: Question[], answers: Answers) =>
  questions.length === 0 ? 0 : Math.round((answeredCount(questions, answers) / questions.length) * 100);

/** Count shown for an assignment: its questions, or the source's number when it has none (expired sample). */
export const assignmentQuestionCount = (a: Assignment) => a.questions.length || a.totalQuestions;

/** "1 = Beginner, 5 = Expert" → ['Beginner', 'Expert']; the scale's end labels come from the question description. */
export function ratingEndLabels(description?: string): [string, string] | null {
  const m = description?.match(/^\s*1\s*=\s*([^,]+?)\s*,\s*\d+\s*=\s*(.+?)\s*$/);
  return m ? [m[1], m[2]] : null;
}

/* ── Dates ─────────────────────────────────────────────────────────────── */

/** Whole days from `today` to `date` (both YYYY-MM-DD or ISO); negative when past. */
export function daysUntil(date: string, today: Date = new Date()): number {
  return Math.ceil((new Date(date).getTime() - today.getTime()) / 86_400_000);
}

/** Local YYYY-MM-DD. */
export function isoDay(d: Date = new Date()): string {
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

/** "12 minutes" from a start and end time; at least one minute. */
export function minutesBetween(startISO: string, end: Date = new Date()): string {
  const mins = Math.max(1, Math.round((end.getTime() - new Date(startISO).getTime()) / 60_000));
  return `${mins} minute${mins === 1 ? '' : 's'}`;
}

/* ── Builder validation (SurveyBuilderPage) ────────────────────────────── */

export interface SettingsForm {
  title: string;
  startDate: string;
  endDate: string;
}

/** "Next: Add Questions" checks, shown inline under the fields. */
export function settingsErrors(f: SettingsForm): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!f.title.trim()) errors.surveyTitle = 'Survey title is required';
  if (!f.startDate) errors.startDate = 'Start date is required';
  if (!f.endDate) errors.endDate = 'End date is required';
  if (f.startDate && f.endDate && new Date(f.startDate) >= new Date(f.endDate)) errors.endDate = 'End date must be after start date';
  return errors;
}

export function questionsError(questions: Question[]): string | null {
  for (const q of questions) {
    if (!q.title.trim()) return 'All questions must have a title';
    if (hasOptions(q.type) && (!q.options || q.options.length < 2)) return 'Multiple choice and dropdown questions must have at least 2 options';
  }
  return null;
}

export type SaveKind = 'draft' | 'scheduled' | 'active';

/** The source's `handleSave` checks, in order. Returns the first error message, or null. */
export function saveError(kind: SaveKind, f: SettingsForm & { questions: Question[] }): string | null {
  if (!f.title.trim()) return 'Survey title is required';
  if (kind !== 'draft') {
    if (f.questions.length === 0) return 'Please add at least one question';
    const q = questionsError(f.questions);
    if (q) return q;
    if (!f.startDate || !f.endDate) return 'Please set start and end dates for scheduled/active surveys';
    if (new Date(f.startDate) >= new Date(f.endDate)) return 'End date must be after start date';
    return null;
  }
  return f.questions.length > 0 ? questionsError(f.questions) : null;
}

/** Publishing a survey whose start date is still ahead schedules it. */
export const publishKind = (startDate: string, now: Date = new Date()): 'scheduled' | 'active' =>
  startDate && new Date(startDate) > now ? 'scheduled' : 'active';

export const SAVE_MESSAGE: Record<SaveKind, string> = {
  active: 'Survey published successfully!',
  scheduled: 'Survey scheduled successfully!',
  draft: 'Survey saved as draft',
};

/* ── Audience ──────────────────────────────────────────────────────────── */

export const EMPTY_AUDIENCE: Audience = { all: false, learners: [], cohorts: [], departments: [], designations: [] };

export const hasAudience = (a: Audience) =>
  a.all || a.learners.length > 0 || a.cohorts.length > 0 || a.departments.length > 0 || a.designations.length > 0;

/**
 * Learners who can be excluded, from the audience chosen so far (source `exclusionPool`). Cohorts and
 * designations are not on the learner records, so they add nobody; with no selection at all, everyone.
 */
export function exclusionPool(a: Audience, learners: Learner[]): Learner[] {
  if (a.all) return learners;
  const combined = learners.filter((l) => a.learners.includes(l.id) || a.departments.includes(l.department));
  if (combined.length === 0 && a.cohorts.length === 0) return learners;
  return combined;
}

export const matchesLearner = (l: Learner, query: string) => {
  const q = query.toLowerCase();
  return l.name.toLowerCase().includes(q) || l.email.toLowerCase().includes(q);
};

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** "Sending to:" chips, in source order. */
export function audienceChips(a: Audience): string[] {
  const chips: string[] = [];
  if (a.all) chips.push('All Learners');
  if (a.learners.length) chips.push(plural(a.learners.length, 'individual'));
  if (a.cohorts.length) chips.push(plural(a.cohorts.length, 'cohort'));
  if (a.departments.length) chips.push(plural(a.departments.length, 'dept'));
  if (a.designations.length) chips.push(plural(a.designations.length, 'designation'));
  return chips;
}

/** Learners the survey reaches that the prototype can count (all, individuals, departments), less exclusions. */
export function audienceSize(a: Audience, excluded: string[], learners: Learner[]): number {
  if (!hasAudience(a)) return 0;
  const pool = a.all ? learners : learners.filter((l) => a.learners.includes(l.id) || a.departments.includes(l.department));
  return pool.filter((l) => !excluded.includes(l.id)).length;
}

/* ── Survey list ───────────────────────────────────────────────────────── */

export const nextId = (items: { id: number }[]) => items.reduce((m, s) => Math.max(m, s.id), 0) + 1;

/** "Duplicate": a draft copy at the top of the list, as in the source. */
export function duplicateOf(survey: Survey, all: Survey[], today = isoDay()): Survey {
  return { ...survey, id: nextId(all), title: `${survey.title} (Copy)`, status: 'draft', totalResponses: 0, createdDate: today, isTemplate: false };
}

/** List text for the audience: a learner count when known, otherwise the audience label. */
export function audienceLabel(s: Survey): string {
  if (s.targetResponses > 0) return s.targetResponses > 200 ? '200+ Learners' : `${s.targetResponses} Learners`;
  return s.targetAudience;
}

export const responseRate = (s: Pick<Survey, 'totalResponses' | 'targetResponses'>) =>
  s.targetResponses > 0 ? Math.round((s.totalResponses / s.targetResponses) * 100) : null;

/* ── CSV (SurveyDetailsPage `handleDownload`) ──────────────────────────── */

export const csvCell = (c: string | number) => `"${String(c).replace(/"/g, '""')}"`;
export const toCsv = (rows: (string | number)[][]) => rows.map((r) => r.map(csvCell).join(',')).join('\n');

export const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

/** Header row + one row per respondent; question columns come from the first respondent, as in the source. */
export function responsesCsv(respondents: RespondentResponse[]): string {
  const questions = respondents[0]?.answers.map((a) => a.question) ?? [];
  const rows = respondents.map((r) => [
    r.respondentName ?? r.anonymousId,
    shortDate(r.submittedAt),
    ...questions.map((q) => r.answers.find((a) => a.question === q)?.response ?? ''),
  ]);
  return toCsv([['Respondent', 'Date', ...questions], ...rows]);
}

export const csvFileName = (title: string) => `${title.replace(/\s+/g, '_')}_responses.csv`;
