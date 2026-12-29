import { useSyncExternalStore } from 'react';

/** Same key as `source/model.ts` (kept separate so the shell bundle does not load the competency model). */
const STORE_KEY = 'axle-competency-v1';

let lastRaw: string | null = null;
let lastCount = 0;

/**
 * Proof submissions awaiting review (the source header's bell counted the same). Read on each shell render,
 * so the saved data is parsed again only when it has changed.
 */
export function pendingProofCount(): number {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORE_KEY);
  } catch {
    return 0;
  }
  if (raw === lastRaw) return lastCount;
  lastRaw = raw;
  try {
    const proofs = raw ? (JSON.parse(raw)?.workflow?.proofs as Array<{ status?: string }> | undefined) : undefined;
    lastCount = Array.isArray(proofs) ? proofs.filter((p) => p.status === 'Under Review').length : 0;
  } catch {
    lastCount = 0;
  }
  return lastCount;
}

/** Fired by the workspace after each save, so the sidebar badge updates without a reload. */
export const COMPETENCY_CHANGED = 'axle-competency-changed';

export function notifyCompetencyChanged(): void {
  window.dispatchEvent(new Event(COMPETENCY_CHANGED));
}

function subscribe(onChange: () => void) {
  window.addEventListener(COMPETENCY_CHANGED, onChange);
  window.addEventListener('storage', onChange); // another tab
  return () => {
    window.removeEventListener(COMPETENCY_CHANGED, onChange);
    window.removeEventListener('storage', onChange);
  };
}

/** Nav badges for the manager item: proofs awaiting review. */
export function useCompetencyBadges() {
  const pending = useSyncExternalStore(subscribe, pendingProofCount, () => 0);
  return { 'team-skill-progress': pending };
}
