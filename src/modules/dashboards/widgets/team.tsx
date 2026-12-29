import type { LucideIcon } from 'lucide-react';
import { Clock, Info, Radio, Users } from 'lucide-react';
import { Avatar, ProgressRow, chartColor, cn } from '@/design-system';
import type { teamSkillInsight } from '../data';
import { Card } from './Card';

/* Reporting Manager "My Team" widgets. */

export function TeamSummaryTile({ icon: Icon, tone, label, description, value }: { icon: LucideIcon; tone: 'blue' | 'green' | 'amber'; label: string; description: string; value: number }) {
  const tint = { blue: 'bg-blue-50 text-blue-700', green: 'bg-green-50 text-green-700', amber: 'bg-amber-100 text-amber-700' }[tone];
  return (
    <section aria-label={label} className="flex items-center gap-4 rounded-xl border border-border bg-white px-5 py-4 shadow-sm">
      <span className={cn('flex size-11 shrink-0 items-center justify-center rounded-lg', tint)}>
        <Icon aria-hidden className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="m-0 text-sm font-semibold text-fg">{label}</p>
        <p className="m-0 text-xs text-fg-secondary">{description}</p>
      </div>
      <span className="text-[28px] font-bold leading-none text-fg">{value}</span>
    </section>
  );
}

export const teamSummaryIcons = { total: Users, live: Radio, awaiting: Clock };

/** Team Skill Insight, wide (Figma component "Team Skill Insight widget", Size=Wide, State=Default). */
export function TeamSkillInsight({ data }: { data: typeof teamSkillInsight }) {
  const pct = Math.round((data.attained / data.teamSize) * 100);
  const withGap = data.gap.inProgress + data.gap.notStarted;
  const maxGap = Math.max(data.teamSize, ...data.topGaps.map((g) => g.users));
  // "View all", the proof rows and "Review all" open Competency pages, which arrive in Phase 11 (D-25).
  return (
    <Card title="Team Skill Insight" className="lg:col-span-2 xl:col-span-3">
      <div className="grid gap-6 xl:grid-cols-3 xl:divide-x xl:divide-border">
        <div className="xl:pr-6">
          <h3 className="m-0 mb-2 text-sm font-semibold text-fg">Team status</h3>
          <p className="m-0 text-[13px] text-fg-secondary">Attained expected skills</p>
          <div className="mt-0.5 flex items-baseline justify-between gap-3">
            <p className="m-0">
              <span className="text-[28px] font-bold leading-none text-fg">{data.attained}</span>
              <span className="text-sm text-fg-secondary"> / {data.teamSize} Users</span>
            </p>
            <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-700">{pct}% of team</span>
          </div>
          <ProgressRow label="Team members who attained their expected skills" hideLabel value={pct} color={chartColor.green} size="md" className="mt-2" />
          <p className="m-0 mt-3 text-[13px] text-fg-secondary">{withGap} Users with a skill gap</p>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <p className="m-0 flex items-center gap-2 rounded-lg bg-green-50 px-4 py-4">
              <span className="text-xl font-bold text-fg">{data.gap.inProgress}</span>
              <span className="text-[13px] text-fg-body">In progress</span>
            </p>
            <p className="m-0 flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-4">
              <span className="text-xl font-bold text-fg">{data.gap.notStarted}</span>
              <span className="text-[13px] text-fg-body">Not started</span>
            </p>
          </div>
          <p className="m-0 mt-3 flex items-center gap-2 rounded-lg bg-surface-page px-3 py-2 text-xs text-fg-body">
            <Info aria-hidden className="size-3.5 text-fg-secondary" />
            {data.notAssigned} users not assigned to any skills.
          </p>
        </div>

        <div className="xl:px-6">
          <h3 className="m-0 mb-3 text-sm font-semibold text-fg">Top skill gaps</h3>
          <ul className="m-0 flex list-none flex-col gap-4 p-0">
            {data.topGaps.map((g) => (
              <li key={g.skill}>
                <ProgressRow label={g.skill} trailing={`${g.users} Users`} value={(g.users / maxGap) * 100} />
              </li>
            ))}
          </ul>
        </div>

        <div className="xl:pl-6">
          <h3 className="m-0 mb-3 flex items-center justify-between text-sm font-semibold text-fg">
            Proof submissions pending review
            <span className="rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary-strong">
              <span className="sr-only">Pending: </span>
              {data.pendingProofs}
            </span>
          </h3>
          <ul aria-label="Latest proof submissions" className="m-0 flex list-none flex-col gap-2 p-0">
            {data.proofs.map((p, i) => (
              <li key={p.id} className="flex items-center gap-3 rounded-lg bg-surface-page px-3 py-2">
                <Avatar name={p.name} size="md" tone={(['blue', 'gray', 'orange'] as const)[i % 3]} />
                <div className="min-w-0 flex-1">
                  <p className="m-0 truncate text-sm font-semibold text-fg">{p.name}</p>
                  <p className="m-0 truncate text-xs text-fg-secondary">{p.skill}</p>
                </div>
                <span className="text-xs text-fg-secondary">{p.ago}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}
