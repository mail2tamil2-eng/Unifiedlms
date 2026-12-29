import type { ReactNode } from 'react';
import { Link, isRouteErrorResponse, useRouteError } from 'react-router';
import { AlertTriangle, RefreshCw, ServerCrash, ShieldAlert, WifiOff } from 'lucide-react';

/**
 * Error pages, following the Survey User ErrorPage (icon, code, title, guidance, technical details,
 * "Try again" and a way home), with design-system tokens and neutral wording for every module.
 */
type ErrorKind = 'not_found' | 'forbidden' | 'server' | 'network' | 'generic';

const CONTENT: Record<ErrorKind, { code: string; title: string; description: string; icon: ReactNode }> = {
  not_found: {
    code: '404',
    title: 'Page not found',
    description: "The page you're looking for doesn't exist or has moved. Check the address or go back home.",
    icon: <AlertTriangle aria-hidden className="size-8 text-warning-strong" />,
  },
  forbidden: {
    code: '403',
    title: 'Access denied',
    description: "You don't have permission to view this page. Contact your administrator if you think this is a mistake.",
    icon: <ShieldAlert aria-hidden className="size-8 text-accent-strong" />,
  },
  server: {
    code: '500',
    title: 'Server error',
    description: 'Something went wrong on our end. Please try again in a few moments.',
    icon: <ServerCrash aria-hidden className="size-8 text-danger" />,
  },
  network: {
    code: 'Offline',
    title: 'No connection',
    description: "It looks like you're offline. Check your internet connection and try again.",
    icon: <WifiOff aria-hidden className="size-8 text-primary" />,
  },
  generic: {
    code: 'Error',
    title: 'Something went wrong',
    description: 'An unexpected error occurred while loading this page. Try again, or go back home.',
    icon: <AlertTriangle aria-hidden className="size-8 text-danger" />,
  },
};

function kindOf(error: unknown): ErrorKind {
  if (isRouteErrorResponse(error)) {
    if (error.status === 404) return 'not_found';
    if (error.status === 401 || error.status === 403) return 'forbidden';
    if (error.status >= 500) return 'server';
  }
  if (error instanceof TypeError && error.message.includes('fetch')) return 'network';
  return 'generic';
}

function ErrorLayout({ kind, details }: { kind: ErrorKind; details?: string }) {
  const c = CONTENT[kind];
  return (
    <div className="flex min-h-full items-center justify-center p-6">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-border bg-surface text-center shadow-sm">
        <div className="flex flex-col items-center p-8">
          <span className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-surface-muted">{c.icon}</span>
          <p className="mb-2 text-[36px] font-bold leading-none text-fg-secondary">{c.code}</p>
          <h1 className="mb-3 text-[20px] font-bold text-fg">{c.title}</h1>
          <p className="mb-6 text-[13px] leading-relaxed text-fg-secondary">{c.description}</p>
          {details && (
            <div className="mb-6 w-full rounded-lg border border-border bg-surface-page px-4 py-3 text-left">
              <p className="mb-1 text-[12px] font-semibold text-fg-secondary">Error details</p>
              <p className="m-0 break-all font-mono text-[12px] text-fg-body">{details}</p>
            </div>
          )}
          <div className="flex w-full gap-3">
            {kind !== 'not_found' && (
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-white text-[13px] font-medium text-fg-body hover:bg-surface-page focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <RefreshCw aria-hidden className="size-4" /> Try again
              </button>
            )}
            <Link
              to="/"
              className="inline-flex h-10 flex-1 items-center justify-center rounded-lg bg-primary text-[13px] font-semibold text-white hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Go to home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  return <ErrorLayout kind="not_found" />;
}

export function RouteErrorPage() {
  const error = useRouteError();
  const details = import.meta.env.DEV && error instanceof Error ? error.message : undefined;
  return <ErrorLayout kind={kindOf(error)} details={details} />;
}
