/**
 * Survey state for both halves, kept in the browser under `axle-surveys-v1` (D-28). No backend exists
 * and none is invented: publishing, reminders and delivery to learners are not simulated.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { notify } from '@/design-system/components';
import { duplicateOf, isoDay, minutesBetween, nextId } from './model.ts';
import * as seed from './seed.ts';
import type { Answers, Assignment, Survey } from './types.ts';

export const SURVEYS_KEY = 'axle-surveys-v1';

interface State {
  surveys: Survey[];
  assignments: Assignment[];
}

const initial = (): State => ({ surveys: seed.SURVEYS, assignments: seed.ASSIGNMENTS });

function load(): State {
  try {
    const raw = JSON.parse(localStorage.getItem(SURVEYS_KEY) ?? 'null');
    if (raw && Array.isArray(raw.surveys) && Array.isArray(raw.assignments)) return { surveys: raw.surveys, assignments: raw.assignments };
  } catch { /* corrupt storage: start from the sample data */ }
  return initial();
}

function useSurveyState() {
  const [state, setState] = useState<State>(load);
  const warned = useRef(false);
  useEffect(() => {
    try {
      localStorage.setItem(SURVEYS_KEY, JSON.stringify(state));
    } catch {
      if (!warned.current) {
        warned.current = true;
        notify.warning('Changes could not be saved in this browser', { description: 'They will be lost when you reload.' });
      }
    }
  }, [state]);

  const survey = useCallback((id: number) => state.surveys.find((s) => s.id === id), [state.surveys]);
  const assignment = useCallback((id: number) => state.assignments.find((a) => a.id === id), [state.assignments]);

  /** Creates (id 0) or replaces a survey; returns its id. New surveys go to the top of the list. */
  const saveSurvey = useCallback((s: Survey): number => {
    const exists = s.id !== 0 && state.surveys.some((x) => x.id === s.id);
    const id = exists ? s.id : nextId(state.surveys);
    setState((prev) => exists
      ? { ...prev, surveys: prev.surveys.map((x) => (x.id === id ? s : x)) }
      : { ...prev, surveys: [{ ...s, id }, ...prev.surveys] });
    return id;
  }, [state.surveys]);

  const deleteSurvey = useCallback((id: number) => {
    setState((prev) => ({ ...prev, surveys: prev.surveys.filter((s) => s.id !== id) }));
  }, []);

  const duplicateSurvey = useCallback((id: number) => {
    setState((prev) => {
      const s = prev.surveys.find((x) => x.id === id);
      return s ? { ...prev, surveys: [duplicateOf(s, prev.surveys), ...prev.surveys] } : prev;
    });
  }, []);

  const updateAssignment = useCallback((id: number, fn: (a: Assignment) => Assignment) => {
    setState((prev) => ({ ...prev, assignments: prev.assignments.map((a) => (a.id === id ? fn(a) : a)) }));
  }, []);

  /** "Save Draft": keeps the answers; a survey not yet started moves to In Progress. */
  const saveDraft = useCallback((id: number, answers: Answers) => {
    updateAssignment(id, (a) => ({
      ...a,
      answers,
      status: a.status === 'yet_to_start' ? 'pending' : a.status,
      startedAt: a.startedAt ?? new Date().toISOString(),
    }));
  }, [updateAssignment]);

  const submit = useCallback((id: number, answers: Answers, opts: { revealIdentity: boolean; openedAt: string }) => {
    updateAssignment(id, (a) => ({
      ...a,
      answers,
      status: 'completed',
      completedDate: isoDay(),
      revealedIdentity: a.allowAnonymous ? opts.revealIdentity : true,
      completedIn: minutesBetween(a.startedAt ?? opts.openedAt),
    }));
  }, [updateAssignment]);

  return useMemo(
    () => ({ ...state, survey, assignment, saveSurvey, deleteSurvey, duplicateSurvey, saveDraft, submit }),
    [state, survey, assignment, saveSurvey, deleteSurvey, duplicateSurvey, saveDraft, submit],
  );
}

type SurveyStore = ReturnType<typeof useSurveyState>;
const Ctx = createContext<SurveyStore | null>(null);

/** Mounted once around the shell for both survey modules (same component, D-16). */
export function SurveyProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useSurveyState()}>{children}</Ctx.Provider>;
}

export function useSurveys(): SurveyStore {
  const v = useContext(Ctx);
  if (!v) throw new Error('useSurveys must be used inside SurveyProvider');
  return v;
}
