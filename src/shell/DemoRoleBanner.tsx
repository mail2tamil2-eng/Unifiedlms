import type { ReactNode } from 'react';
import { ROLE_LABELS, type Role } from '@/platform/auth/roles.ts';

/** Shown while the demo "view as" control overrides the account role. Not a security boundary. */
export function DemoRoleBanner({ role, accountRole, onReset, icon }: { role: Role; accountRole: Role; onReset: () => void; icon?: ReactNode }) {
  return (
    <div role="status" className="flex items-center gap-2 border-b border-primary-border bg-primary-soft px-8 py-2 text-[13px] text-primary-strong">
      {icon}
      <span>
        Demo preview: viewing as <b className="font-semibold">{ROLE_LABELS[role]}</b>.
      </span>
      <button
        type="button"
        onClick={onReset}
        className="ml-auto rounded font-semibold underline underline-offset-4 hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        Back to {ROLE_LABELS[accountRole]}
      </button>
    </div>
  );
}
