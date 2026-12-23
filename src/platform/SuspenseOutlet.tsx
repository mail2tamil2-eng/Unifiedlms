import { Suspense } from 'react';
import { Outlet, type OutletProps } from 'react-router';

/** The one loading message lazy module pages show while their code downloads (Phase 12). */
export function PageLoading({ className = '' }: { className?: string }) {
  return (
    <p role="status" className={`text-sm text-fg-muted ${className}`.trim()}>
      Loading…
    </p>
  );
}

/**
 * A route outlet that waits for lazy pages. Every module lazy-loads its pages so each module ships as
 * its own bundle (Phase 12 exit criterion) and puts one of these at the top of its routes.
 */
export function SuspenseOutlet({ context, fallbackClassName }: OutletProps & { fallbackClassName?: string }) {
  return (
    <Suspense fallback={<PageLoading className={fallbackClassName} />}>
      <Outlet context={context} />
    </Suspense>
  );
}
