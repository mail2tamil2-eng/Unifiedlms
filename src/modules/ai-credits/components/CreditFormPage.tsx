import { useEffect, type ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/design-system';
import './CreditFormPage.css';

export function CreditFormPage({ title, description, onBack, backLabel = 'Back', onSubmit, footer, children, busy = false, noValidate = false }: {
  busy?: boolean;
  noValidate?: boolean;
  title: string;
  description?: string;
  onBack: () => void;
  backLabel?: string;
  onSubmit: () => void;
  footer: ReactNode;
  children: ReactNode;
}) {
  useEffect(() => { window.scrollTo({ top: 0 }); }, [title]);
  return <div className="credit-form-page">
    <div className="w-full space-y-4">
      <Button disabled={busy} variant="ghost" size="sm" leftIcon={<ArrowLeft className="size-4" />} onClick={onBack}>{backLabel}</Button>
      <header>
        <h1 className="text-[20px] font-bold text-fg">{title}</h1>
        {description && <p className="mt-1.5 text-sm text-fg-muted">{description}</p>}
      </header>
      <form noValidate={noValidate} aria-busy={busy} className="overflow-hidden rounded-2xl border border-border bg-white" onSubmit={event => { event.preventDefault(); onSubmit(); }}>
        <fieldset disabled={busy} className="min-w-0 p-5 sm:p-6">{children}</fieldset>
        <div className="border-t border-border bg-surface-page px-5 py-3 sm:px-6">{footer}</div>
      </form>
    </div>
  </div>;
}
