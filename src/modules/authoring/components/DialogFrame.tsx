import { useEffect, useEffectEvent, useId, useRef, type ReactNode } from 'react';

/**
 * Dialog behaviour for the source pages' own pop-ups (added in the migration, D-29; one copy since Phase 12):
 * Escape closes, focus moves into the dialog on open and back to the opener on close. Runs once per opening,
 * so callers may pass inline functions.
 */
function useDialogFocus(onClose: () => void, initialFocus: () => HTMLElement | null | undefined) {
  const close = useEffectEvent(onClose);
  const focusIn = useEffectEvent(initialFocus);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    focusIn()?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); opener?.focus?.(); };
  }, []);
}

/** For pop-ups with their own markup: put `dialogProps` on the dialog, `titleId` on its title and `ref` on the button to focus first. */
export function useDialog(onClose: () => void) {
  const ref = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  useDialogFocus(onClose, () => ref.current);
  return { ref, titleId, dialogProps: { role: 'dialog' as const, 'aria-modal': true, 'aria-labelledby': titleId } };
}

/** A dialog wrapper (role="dialog") that focuses its first control. Visuals stay the source's. */
export function DialogFrame({ onClose, labelledBy, className, children }: {
  onClose: () => void;
  labelledBy: string;
  className: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useDialogFocus(onClose, () => ref.current?.querySelector<HTMLElement>('button, [href], input, select, textarea'));
  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={labelledBy} className={className}>
      {children}
    </div>
  );
}
