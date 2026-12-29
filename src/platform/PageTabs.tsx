import { NavLink } from 'react-router';
import { cn } from '@/design-system';

export interface PageTab {
  label: string;
  /** Route the tab opens. Tabs are links, so each tab has its own URL and works with back/forward. */
  to: string;
  /** Match the path exactly (use for a parent path that other tabs live under). */
  end?: boolean;
}

/**
 * Route-linked page tabs, as in the Figma role dashboards ("Dashboard | Report | My Courses").
 * Uses links with `aria-current="page"` (navigation), not the ARIA tab pattern, because each tab is a page.
 * For tabs that switch content on one page, use the design-system `Tabs`.
 */
export function PageTabs({ tabs, label, className }: { tabs: readonly PageTab[]; label: string; className?: string }) {
  return (
    <nav aria-label={label} className={cn('mb-6 border-b border-border', className)}>
      <ul className="m-0 flex list-none gap-1 p-0">
        {tabs.map((t) => (
          <li key={t.to}>
            <NavLink
              to={t.to}
              end={t.end}
              className={({ isActive }) =>
                cn(
                  '-mb-px inline-flex border-b-2 px-3.5 py-2 text-[13px] transition-colors',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-t',
                  isActive ? 'border-primary font-semibold text-primary' : 'border-transparent text-fg-secondary hover:text-fg-body',
                )
              }
            >
              {t.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
