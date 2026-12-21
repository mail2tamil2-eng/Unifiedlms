/**
 * Shared survey model (MIGRATION_PLAN Phase 9). Survey Admin and Survey User each declared the same
 * `QuestionType` / `Question` shape inline in their pages; it now lives here once.
 */

export type QuestionType = 'mcq-single' | 'mcq-multiple' | 'dropdown' | 'rating' | 'open-ended' | 'date' | 'time';

export interface Question {
  id: string;
  type: QuestionType;
  title: string;
  description?: string;
  required: boolean;
  options?: string[];
  ratingScale?: number;
}

/** An answer: text, a chosen option, several options (mcq-multiple) or a rating number. */
export type Answer = string | number | string[];
export type Answers = Record<string, Answer>;

/* ── Admin (Survey Admin) ──────────────────────────────────────────────── */

export type SurveyStatus = 'draft' | 'scheduled' | 'active' | 'closed';

/** Target audience chosen in the builder. Selections from all tabs combine. */
export interface Audience {
  all: boolean;
  learners: string[];
  cohorts: string[];
  departments: string[];
  designations: string[];
}

export interface Survey {
  id: number;
  title: string;
  description: string;
  status: SurveyStatus;
  /** List text when no learner count is known, e.g. "All Learners". */
  targetAudience: string;
  /**
   * Question count shown in lists. Equals `questions.length` once questions are saved; the source's
   * sample surveys only carry a count.
   */
  totalQuestions: number;
  totalResponses: number;
  targetResponses: number;
  startDate: string;
  endDate: string;
  createdBy: string;
  createdDate: string;
  isTemplate: boolean;
  reminderDays?: number;
  /** Builder fields; absent on source sample surveys until they are edited and saved. */
  questions?: Question[];
  startTime?: string;
  endTime?: string;
  audience?: Audience;
  excludedLearners?: string[];
  allowAnonymous?: boolean;
}

/** One row of the Individual Responses table. `respondentName` is null when the respondent stayed anonymous. */
export interface RespondentResponse {
  id: string;
  respondentName: string | null;
  anonymousId: string;
  submittedAt: string;
  answers: { question: string; response: string }[];
}

export interface AggregateData {
  questionId: string;
  questionText: string;
  questionType: string;
  responses: Record<string, number>;
  totalResponses: number;
}

export interface Learner {
  id: string;
  name: string;
  email: string;
  department: string;
}

/* ── Learner (Survey User) ─────────────────────────────────────────────── */

/** `pending` is shown as "In Progress" (source wording). */
export type AssignmentStatus = 'yet_to_start' | 'pending' | 'completed' | 'expired';

export interface Assignment {
  id: number;
  title: string;
  description: string;
  /** Longer text shown on the take and response pages; falls back to `description`. */
  intro?: string;
  status: AssignmentStatus;
  startDate: string;
  dueDate: string;
  assignedDate: string;
  completedDate?: string;
  isUrgent: boolean;
  /** Count shown when the survey has no questions in the prototype data (expired sample). */
  totalQuestions: number;
  questions: Question[];
  /** Saved draft, or the submitted answers once completed. */
  answers: Answers;
  allowAnonymous: boolean;
  /** Set on submit: true when the learner chose to show their name. */
  revealedIdentity?: boolean;
  /** When the learner first saved a draft (ISO); used for "Time taken". */
  startedAt?: string;
  /** "Time taken" on My Response, e.g. "12 minutes". */
  completedIn?: string;
}
