import type { LucideIcon } from 'lucide-react';
import { CircleAlert, Clock, FileX, UserMinus, UserX } from 'lucide-react';
import {
  AlertFlag,
  BarChart,
  ChartLegend,
  MetricRow,
  StatTile,
  StatTileGrid,
  chartColor,
  cn,
  type MetricTone,
} from '@/design-system';
import type { ReactNode } from 'react';

/* Widgets shared by the analytics pages (Trainer Training Analytics, Reporting Manager My Team, Admin Report). */

/** Page section with a coloured dot heading ("E-Learning Courses", "ILT Trainings", "My Mentees"). */
export function AnalyticsSection({ title, dot, children }: { title: string; dot: string; children: ReactNode }) {
  const id = `section-${title.toLowerCase().replace(/\W+/g, '-')}`;
  return (
    <section aria-labelledby={id} className="mb-8 last:mb-0">
      <h2 id={id} className="m-0 mb-4 flex items-center gap-2 text-sm font-semibold text-fg">
        <span aria-hidden className={cn('size-2.5 rounded-full', dot)} />
        {title}
      </h2>
      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">{children}</div>
    </section>
  );
}

/** Course overview tiles: Total, Active, Hidden, Upcoming, Expired, and the mandatory flag. */
export function CourseOverviewTiles({ total, active, hidden, upcoming, expired, mandatory }: { total: number; active: number; hidden: number; upcoming: number; expired: number; mandatory: number }) {
  return (
    <>
      <StatTileGrid>
        <StatTile tone="blue" value={total} label="Total" />
        <StatTile tone="green" value={active} label="Active" />
        <StatTile tone="violet" value={hidden} label="Hidden" />
        <StatTile tone="amber" value={upcoming} label="Upcoming" />
        <StatTile tone="red" value={expired} label="Expired" />
      </StatTileGrid>
      <AlertFlag icon={CircleAlert}>{mandatory} Mandatory Courses</AlertFlag>
    </>
  );
}

export interface RiskItem {
  icon: LucideIcon;
  label: string;
  description?: string;
  value: number;
  tone: MetricTone;
}

/** Stack of at-risk counts. `accent` uses tinted rows with a left border (Training Analytics). */
export function RiskList({ items, accent, toneValue = true }: { items: readonly RiskItem[]; accent?: boolean; toneValue?: boolean }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-3 p-0">
      {items.map((i) => (
        <li key={i.label}>
          <MetricRow icon={i.icon} tone={i.tone} toneValue={toneValue} accent={accent} label={i.label} description={i.description} value={i.value} />
        </li>
      ))}
    </ul>
  );
}

export const coursesAtRiskItems = ({ expiring, overdue, nonEnrolled }: { expiring: number; overdue: number; nonEnrolled: number }, expiringLabel = 'Expiring in 7 days'): RiskItem[] => [
  { icon: Clock, label: expiringLabel, description: 'Courses nearing deadline', value: expiring, tone: 'amber' },
  { icon: CircleAlert, label: 'Overdue Courses', description: 'Past completion date', value: overdue, tone: 'red' },
  { icon: FileX, label: 'Non-Enrolled Courses', description: 'No learners assigned', value: nonEnrolled, tone: 'violet' },
];

export const usersAtRiskItems = ({ idle, overdue, nonEnrolled }: { idle: number; overdue: number; nonEnrolled?: number }, labels = { idle: 'Idle users', overdue: 'Overdue Users' }): RiskItem[] => [
  { icon: UserX, label: labels.idle, value: idle, tone: 'amber' },
  { icon: CircleAlert, label: labels.overdue, value: overdue, tone: 'red' },
  ...(nonEnrolled === undefined ? [] : [{ icon: UserMinus, label: 'Non-enrolled Users', value: nonEnrolled, tone: 'violet' as const }]),
];

/** Learners by completion band (Learning Pulse / Mentees Learning Pulse). Status colours always come with their label. */
export function LearningPulseChart({ onTrack, needsAttention, atRisk, label }: { onTrack: number; needsAttention: number; atRisk: number; label: string }) {
  const bands = [
    { label: 'On Track', hint: '(>75% completion)', value: onTrack, color: chartColor.green },
    { label: 'Needs Attention', hint: '(40-75% completion)', value: needsAttention, color: chartColor.warning },
    { label: 'At Risk', hint: '(<40% completion)', value: atRisk, color: chartColor.red },
  ];
  return (
    <>
      <BarChart label={label} ticks={[0, 15, 30, 45, 60]} height={160} barWidth={52} data={bands.map((b) => ({ label: b.label, values: [b.value], color: b.color }))} />
      <ChartLegend className="mt-5 border-t border-border pt-4" items={bands.map(({ label: l, hint, value, color }) => ({ label: l, hint, value, color }))} />
    </>
  );
}
