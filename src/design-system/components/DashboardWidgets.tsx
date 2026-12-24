import type { LucideIcon } from 'lucide-react';
import type { ComponentType, ReactNode } from 'react';
import { Clock, SquareArrowOutUpRight, Users } from 'lucide-react';
import { cn } from '../utils/cn';

/**
 * Widget set for the role dashboards (Figma New Dashboard, Phase 8). Layout and copy follow the
 * Figma frames; colours use the design tokens. Charts live in Charts.tsx.
 */

/* ── DashboardCard ──────────────────────────────────────────────────────── */

export interface DashboardCardProps {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Page the card's "open" icon goes to. Omitted means no icon (no destination exists yet, D-25). */
  to?: string;
  /** Accessible name of the open icon; defaults to "Open {title}". */
  toLabel?: string;
  /** Extra header content left of the open icon (filter label, button). */
  action?: ReactNode;
  /** Link component for `to` (the router's `Link`); defaults to a plain anchor, so the design system stays router-free. */
  linkAs?: ComponentType<CardLinkProps>;
  /** Heading level inside the page (cards sit under the page's h1). */
  headingLevel?: 2 | 3;
  className?: string;
  children?: ReactNode;
}

export interface CardLinkProps {
  to: string;
  className?: string;
  'aria-label'?: string;
  children?: ReactNode;
}

const AnchorLink = ({ to, ...rest }: CardLinkProps) => <a href={to} {...rest} />;

/** White dashboard card with a title row and an optional "open" link. */
export function DashboardCard({ title, subtitle, to, toLabel, action, linkAs: LinkAs = AnchorLink, headingLevel = 2, className, children }: DashboardCardProps) {
  const H = `h${headingLevel}` as const;
  return (
    <section className={cn('flex min-w-0 flex-col rounded-xl border border-border bg-white p-5 shadow-sm', className)}>
      <header className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <H className="m-0 text-base font-semibold text-fg">{title}</H>
          {subtitle && <p className="mt-0.5 text-[13px] text-fg-muted">{subtitle}</p>}
        </div>
        {(action || to) && (
          <div className="flex shrink-0 items-center gap-3">
            {action}
            {to && (
              <LinkAs
                to={to}
                aria-label={toLabel ?? `Open ${typeof title === 'string' ? title : 'details'}`}
                className="rounded text-primary hover:text-primary-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <SquareArrowOutUpRight aria-hidden className="size-4" />
              </LinkAs>
            )}
          </div>
        )}
      </header>
      {children}
    </section>
  );
}

/** Sub-heading inside a card that holds two widgets ("ILT Session" under "Course Overview"). */
export function CardSection({ title, action, children, className }: { title: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn('mt-4 border-t border-border pt-4', className)}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="m-0 text-base font-semibold text-fg">{title}</h3>
        {action}
      </div>
      {children}
    </div>
  );
}

/* ── StatTile ───────────────────────────────────────────────────────────── */

export type TileTone = 'blue' | 'green' | 'violet' | 'amber' | 'red' | 'gray' | 'white';

const tileBg: Record<TileTone, string> = {
  blue: 'bg-blue-50',
  green: 'bg-green-50',
  violet: 'bg-violet-50',
  amber: 'bg-amber-50',
  red: 'bg-red-50',
  gray: 'bg-surface-page',
  white: 'bg-white border border-border shadow-sm',
};

/** Value colours that keep 4.5:1 on the matching tint (700 steps). */
const tileValue: Record<TileTone, string> = {
  blue: 'text-blue-700',
  green: 'text-green-700',
  violet: 'text-violet-700',
  amber: 'text-amber-700',
  red: 'text-red-700',
  gray: 'text-fg',
  white: 'text-fg',
};

export interface StatTileProps {
  value: ReactNode;
  label: ReactNode;
  tone?: TileTone;
  /** Colour the value with the tile's tone (Training Analytics) instead of the default ink. */
  toneValue?: boolean;
  /** `label-first` puts the label above the value ("eLearning Courses / 21/140"). `inline` puts them on one row. */
  layout?: 'value-first' | 'label-first' | 'inline';
  align?: 'start' | 'center';
  className?: string;
}

/** Tinted number tile ("248 Total", "18 Completed"). */
export function StatTile({ value, label, tone = 'blue', toneValue, layout = 'value-first', align = 'start', className }: StatTileProps) {
  const v = <span className={cn('block text-xl font-bold leading-tight', toneValue ? tileValue[tone] : 'text-fg')}>{value}</span>;
  const l = <span className={cn('block text-[13px]', layout === 'label-first' ? 'font-medium text-fg' : 'text-fg-secondary')}>{label}</span>;
  return (
    <div
      className={cn(
        'min-w-0 rounded-lg px-3 py-2.5',
        tileBg[tone],
        align === 'center' && 'text-center',
        layout === 'inline' && 'flex items-center justify-between gap-2',
        className,
      )}
    >
      {layout === 'value-first' ? (
        <>
          {v}
          {l}
        </>
      ) : layout === 'label-first' ? (
        <>
          {l}
          <span className="mt-1.5 block">{v}</span>
        </>
      ) : (
        <>
          {l}
          {v}
        </>
      )}
    </div>
  );
}

/** Responsive grid of tiles. */
export function StatTileGrid({ columns = 3, children, className }: { columns?: 2 | 3; children: ReactNode; className?: string }) {
  return <div className={cn('grid gap-3', columns === 3 ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2', className)}>{children}</div>;
}

/* ── Flag ───────────────────────────────────────────────────────────────── */

/** Small solid alert pill ("83 Mandatory Courses", "30 Not enrolled User"). */
export function AlertFlag({ icon: Icon, tone = 'orange', children }: { icon: LucideIcon; tone?: 'orange' | 'red'; children: ReactNode }) {
  return (
    <span className={cn('mt-3 inline-flex self-start items-center gap-1.5 rounded px-2 py-1 text-xs font-semibold text-white', tone === 'orange' ? 'bg-accent-strong' : 'bg-danger-strong')}>
      <Icon aria-hidden className="size-3.5" />
      {children}
    </span>
  );
}

/* ── MetricRow ──────────────────────────────────────────────────────────── */

export type MetricTone = 'amber' | 'red' | 'violet' | 'blue' | 'green' | 'gray';

const metricIcon: Record<MetricTone, string> = {
  amber: 'text-amber-600',
  red: 'text-red-600',
  violet: 'text-violet-600',
  blue: 'text-blue-600',
  green: 'text-green-600',
  gray: 'text-fg-secondary',
};
const metricValue: Record<MetricTone, string> = {
  amber: 'text-amber-700',
  red: 'text-red-700',
  violet: 'text-violet-700',
  blue: 'text-blue-700',
  green: 'text-green-700',
  gray: 'text-fg',
};
const metricAccent: Record<MetricTone, string> = {
  amber: 'border-l-amber-500 bg-amber-50/60',
  red: 'border-l-red-500 bg-red-50/60',
  violet: 'border-l-violet-500 bg-violet-50/60',
  blue: 'border-l-blue-500 bg-blue-50/60',
  green: 'border-l-green-500 bg-green-50/60',
  gray: 'border-l-gray-400 bg-surface-page',
};

export interface MetricRowProps {
  icon?: LucideIcon;
  label: ReactNode;
  description?: ReactNode;
  value: ReactNode;
  /** Icon colour; with `accent`, also the left border and tint. */
  tone?: MetricTone;
  /** Colour the value with the tone (at-risk counts). */
  toneValue?: boolean;
  /** Left accent border and tinted background (Training Analytics). */
  accent?: boolean;
  /** Bigger value ("142"). */
  size?: 'md' | 'lg';
  className?: string;
}

/** Labelled count in a grey or tinted row ("Idle users 142", "Overdue Courses 23"). */
export function MetricRow({ icon: Icon, label, description, value, tone = 'gray', toneValue, accent, size = 'lg', className }: MetricRowProps) {
  return (
    <div className={cn('flex items-center gap-3 rounded-lg px-4 py-3', accent ? cn('border-l-[3px]', metricAccent[tone]) : 'bg-surface-page', className)}>
      {Icon && <Icon aria-hidden className={cn('size-5 shrink-0', metricIcon[tone])} />}
      <div className="min-w-0 flex-1">
        <p className="m-0 text-sm font-medium text-fg">{label}</p>
        {description && <p className="m-0 mt-0.5 text-xs text-fg-secondary">{description}</p>}
      </div>
      <span className={cn('font-bold', size === 'lg' ? 'text-xl' : 'text-base', toneValue ? metricValue[tone] : 'text-fg')}>{value}</span>
    </div>
  );
}

/* ── RankedList ─────────────────────────────────────────────────────────── */

export interface RankedItem {
  id: string;
  name: string;
  detail?: ReactNode;
  value: ReactNode;
  unit?: ReactNode;
  /** Avatar or other leading visual. */
  avatar?: ReactNode;
}

/** Numbered list with a value per row ("Top Learners": rank, avatar, name, points). */
export function RankedList({ items, label, className }: { items: readonly RankedItem[]; label: string; className?: string }) {
  return (
    <ol aria-label={label} className={cn('m-0 list-none space-y-2.5 p-0', className)}>
      {items.map((item, i) => (
        <li key={item.id} className="flex items-center gap-3 rounded-lg bg-surface-page px-3 py-2.5">
          <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-white">
            {i + 1}
          </span>
          <span className="sr-only">Rank {i + 1}:</span>
          {item.avatar}
          <div className="min-w-0 flex-1">
            <p className="m-0 truncate text-sm font-medium text-fg">{item.name}</p>
            {item.detail && <p className="m-0 text-xs text-fg-muted">{item.detail}</p>}
          </div>
          <div className="text-right">
            <p className="m-0 text-lg font-bold leading-tight text-accent-strong">{item.value}</p>
            {item.unit && <p className="m-0 text-xs text-fg-muted">{item.unit}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ── EventList ──────────────────────────────────────────────────────────── */

export type EventKind = 'E-learning' | 'Virtual' | 'Event' | 'Classroom';

const kindTone: Record<EventKind, string> = {
  'E-learning': 'bg-cyan-50 text-cyan-800',
  Virtual: 'bg-orange-50 text-orange-800',
  Event: 'bg-amber-50 text-amber-800',
  Classroom: 'bg-green-50 text-green-800',
};

export interface EventItem {
  id: string;
  title: string;
  kind: EventKind;
  /** Secondary line: date and time range, or a time. */
  when: ReactNode;
  attendees?: number;
  /** Day badge on the left ("5 Aug"); repeated days leave it blank, as in the design. */
  day?: { date: string; month: string };
}

/** Upcoming sessions with a type chip. */
export function EventList({ items, showDays, className }: { items: readonly EventItem[]; showDays?: boolean; className?: string }) {
  return (
    <ul className={cn('m-0 list-none divide-y divide-border p-0', className)}>
      {items.map((e) => (
        <li key={e.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
          {showDays && (
            <span className={cn('flex w-10 shrink-0 flex-col items-center rounded-md py-1', e.day && 'border-t-2 border-t-blue-600 bg-surface-page')}>
              {e.day && (
                <>
                  <span className="text-lg font-bold leading-none text-blue-700">{e.day.date}</span>
                  <span className="text-[11px] text-fg-muted">{e.day.month}</span>
                </>
              )}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="m-0 text-sm font-semibold text-fg">{e.title}</p>
            <p className="m-0 mt-1 flex items-start gap-1.5 text-xs text-fg-muted">
              <Clock aria-hidden className="mt-px size-3.5 shrink-0" />
              <span>
                {e.when}
                {e.attendees !== undefined && (
                  <span className="ml-2 inline-flex items-center gap-1 whitespace-nowrap align-top">
                    <Users aria-hidden className="size-3.5" />
                    <span className="sr-only">Attendees:</span>
                    {e.attendees}
                  </span>
                )}
              </span>
            </p>
          </div>
          <span className={cn('shrink-0 rounded px-1.5 py-0.5 text-xs font-semibold', kindTone[e.kind])}>{e.kind}</span>
        </li>
      ))}
    </ul>
  );
}

/* ── ProgressRow ────────────────────────────────────────────────────────── */

export interface ProgressRowProps {
  /** Names the bar for screen readers; shown above it unless `hideLabel`. */
  label: string;
  hideLabel?: boolean;
  /** 0–100. */
  value: number;
  /** Right side of the label row ("85 Users", "312 (59%)"). */
  trailing?: ReactNode;
  color?: string;
  /** Bar thickness. */
  size?: 'sm' | 'md';
  className?: string;
}

/** Label with a value and a thin bar ("Cybersecurity Fundamentals", "Objection handling 85 Users"). */
export function ProgressRow({ label, hideLabel, value, trailing, color = 'var(--color-chart-blue)', size = 'sm', className }: ProgressRowProps) {
  const pct = Math.min(Math.max(value, 0), 100);
  return (
    <div className={className}>
      {(!hideLabel || trailing) && (
        <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[13px]">
          <span className={cn('min-w-0 text-fg-body', hideLabel && 'sr-only')}>{label}</span>
          {trailing && <span className="shrink-0 font-semibold text-fg">{trailing}</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        className={cn('overflow-hidden rounded-full bg-chart-track', size === 'sm' ? 'h-1.5' : 'h-2.5')}
      >
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}
