import { PauseCircle } from 'lucide-react';
import type { ReactNode } from 'react';

/** Inline note marking FRD scope that is waiting for PM confirmation. */
export function HoldNote({ children }: { children: ReactNode }) {
  return (
    <p className="m-0 flex items-start gap-2 rounded-lg border border-dashed border-gray-300 bg-surface-page px-3 py-2 text-[12px] text-fg-secondary">
      <PauseCircle aria-hidden className="mt-px size-4 shrink-0 text-fg-muted" />
      <span><span className="font-semibold text-fg-body">On hold · </span>{children}</span>
    </p>
  );
}
