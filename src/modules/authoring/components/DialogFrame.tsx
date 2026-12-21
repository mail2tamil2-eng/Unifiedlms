import { useEffect, useEffectEvent, useRef, type ReactNode } from 'react';

/**
 * Dialog semantics for the source pages' own full-screen pop-ups (added in the migration, D-29): role="dialog",
 * Escape closes, focus moves to the first control and back to the opener on close. Visuals stay the source's.
 */
export function DialogFrame({ onClose, labelledBy, className, children }: {
  onClose: () => void;
  labelledBy: string;
  className: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useEffectEvent(onClose);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>('button, [href], input, select, textarea')?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); opener?.focus?.(); };
  }, []);
  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={labelledBy} className={className}>
      {children}
    </div>
  );
}
