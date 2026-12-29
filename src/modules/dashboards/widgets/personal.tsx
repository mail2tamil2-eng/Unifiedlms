import type { LucideIcon } from 'lucide-react';
import { Briefcase, CalendarDays, CircleCheck, Medal, Monitor, Users, Video } from 'lucide-react';
import {
  Avatar,
  EventList,
  ProgressRow,
  RingProgress,
  SegmentBar,
  StatTile,
  chartColor,
  cn,
  type EventItem,
} from '@/design-system';
import certificateImage from '../assets/certificate.png';
import courseCover from '../assets/course-cover.png';
import type { ExpiringCourse, LeaderboardEntry, LearningHours, SkillsSummary } from '../data';
import { Card } from './Card';

/* ── Welcome ── */

export function Welcome({ name }: { name: string }) {
  const first = name.split(/\s+/)[0] ?? name;
  return (
    <div className="mb-5">
      <h1 className="m-0 text-[32px] font-extrabold leading-tight text-primary">Welcome {first}!</h1>
      <p className="m-0 mt-1 text-[15px] text-fg-secondary">Great to have you back! Your learning statistics are now displayed.</p>
    </div>
  );
}

/* ── Course counts ── */

export function CourseCountTiles({ counts }: { counts: readonly { label: string; done: number; total: number }[] }) {
  return (
    <ul aria-label="Your courses" className="m-0 grid list-none grid-cols-3 gap-3 p-0">
      {counts.map((c) => (
        // Each tile fills its cell, so a label that wraps to two lines doesn't make the tiles uneven.
        <li key={c.label} className="h-full">
          <StatTile className="h-full" tone="white" layout="label-first" label={c.label} value={<><span className="sr-only">{c.done} completed of </span><span aria-hidden>{c.done}/</span>{c.total}</>} />
        </li>
      ))}
    </ul>
  );
}

/* ── Leaderboard ── */

const medalTone = ['text-amber-500', 'text-orange-500', 'text-violet-500', 'text-blue-500'];
const avatarTone = ['orange', 'blue', 'gray', 'blue'] as const;

export function Leaderboard({ entries }: { entries: readonly LeaderboardEntry[] }) {
  return (
    <Card title="Leaderboard" subtitle="Your learning journey status">
      <ol aria-label="Leaderboard" className="m-0 list-none space-y-1 rounded-xl bg-surface-page p-2.5">
        {entries.map((e, i) => (
          <li
            key={e.id}
            aria-current={e.you ? 'true' : undefined}
            className={cn(
              'grid grid-cols-[2rem_1.5rem_2rem_1fr_auto] items-center gap-2 rounded-lg px-2.5 py-2 text-sm',
              e.you && 'bg-primary-soft ring-1 ring-primary',
            )}
          >
            <span className="font-bold text-fg">{i + 1}.</span>
            <Medal aria-hidden className={cn('size-5', medalTone[i % medalTone.length])} />
            <Avatar name={e.name} tone={avatarTone[i % avatarTone.length]} size="sm" />
            <span className="truncate text-fg">
              {e.name}
              {e.you && <span className="sr-only"> (you)</span>}
            </span>
            <span className="text-fg">{e.points.toLocaleString('en-US')} pts</span>
          </li>
        ))}
      </ol>
    </Card>
  );
}

/* ── Learning hours ── */

const hourTypes: Record<LearningHours['byType'][number]['type'], { icon: LucideIcon; color: string; tint: string; border: string }> = {
  'E-learning': { icon: Monitor, color: chartColor.blue, tint: 'bg-blue-50 text-blue-700', border: 'border-l-blue-600' },
  Classroom: { icon: Users, color: chartColor.green, tint: 'bg-green-50 text-green-700', border: 'border-l-emerald-600' },
  Virtual: { icon: Video, color: chartColor.amber, tint: 'bg-amber-50 text-amber-700', border: 'border-l-amber-600' },
};

export function LearningHoursCard({ hours, title = 'Learning Hours', headingLevel }: { hours: LearningHours; title?: string; headingLevel?: 2 | 3 }) {
  return (
    <Card title={title} headingLevel={headingLevel}>
      <p className="m-0 mb-4 text-2xl font-bold text-fg">{hours.total}</p>
      <SegmentBar
        label={`${title} by type, in hours`}
        className="mb-5"
        data={hours.byType.map((h) => ({ label: h.type, value: h.hours, color: hourTypes[h.type].color }))}
      />
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {hours.byType.map((h) => {
          const t = hourTypes[h.type];
          return (
            <li key={h.type} className={cn('flex items-center gap-3 rounded-lg border-l-2 bg-white py-2.5 pl-3 pr-4 shadow-[0_0_0_1px_var(--color-border)]', t.border)}>
              <span className={cn('flex size-9 items-center justify-center rounded-lg', t.tint)}>
                <t.icon aria-hidden className="size-[18px]" />
              </span>
              <span className="flex-1 text-sm font-semibold text-fg">{h.type}</span>
              <span className="text-base font-bold text-fg">{h.hours}h</span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/* ── Resume course and certificate ── */

export function ResumeCourseCard({ title, progress }: { title: string; progress: number }) {
  // The design's "Resume Course" button is left out until learner course pages exist (Phase 10, D-25).
  return (
    <section aria-labelledby="resume-course-title" className="flex items-center gap-5 rounded-xl border border-border bg-white p-5 shadow-sm">
      <img src={courseCover} alt="" className="h-[120px] w-[136px] shrink-0 rounded-xl object-cover" />
      <div className="min-w-0 flex-1">
        <p className="m-0 text-xs font-semibold uppercase tracking-wide text-fg-muted">Continue learning</p>
        <h2 id="resume-course-title" className="m-0 mt-1 text-lg font-bold leading-snug text-fg">
          {title}
        </h2>
        <div className="mt-3 flex items-center gap-2">
          <ProgressRow label="Course progress" hideLabel value={progress} color={chartColor.green} className="flex-1" />
          <span className="text-xs font-semibold text-fg">{progress}%</span>
        </div>
      </div>
    </section>
  );
}

export function CertificateCard({ category, title }: { category: string; title: string }) {
  return (
    <section aria-labelledby="certificate-title" className="flex items-center gap-5 rounded-xl border border-border bg-white p-5 shadow-sm">
      <img src={certificateImage} alt="" className="h-[114px] w-[157px] shrink-0 rounded-lg object-cover shadow-sm" />
      <div className="min-w-0 flex-1">
        <p className="m-0 text-xs font-semibold uppercase tracking-wide text-fg-muted">Latest certificate</p>
        <p className="m-0 mt-1 text-[13px] text-fg-secondary">{category}</p>
        <h2 id="certificate-title" className="m-0 text-lg font-bold leading-snug text-fg">
          {title}
        </h2>
      </div>
    </section>
  );
}

/* ── Courses expected to expire ── */

export function ExpiringCoursesCard({ courses }: { courses: readonly ExpiringCourse[] }) {
  return (
    <Card title="Courses Expected to Expire" subtitle="Complete these courses in the next 7 days">
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {courses.map((c) => (
          <li key={c.id} className="rounded-lg bg-surface-page px-4 py-3">
            <div className="mb-2.5 flex items-start justify-between gap-3">
              <h3 className="m-0 text-sm font-semibold text-fg">{c.title}</h3>
              <span className="shrink-0 rounded-full bg-orange-50 px-2 py-0.5 text-xs font-medium text-orange-800">{c.daysLeft}d left</span>
            </div>
            <ProgressRow label={`${c.title} progress`} hideLabel value={c.progress} />
            <p className="m-0 mt-2 flex items-center justify-between text-xs text-fg-secondary">
              <span className="inline-flex items-center gap-1">
                <CalendarDays aria-hidden className="size-3.5" /> Expires: {c.expires}
              </span>
              <span className="font-medium text-fg">{c.progress}%</span>
            </p>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/* ── Upcoming events ── */

export function UpcomingEventsCard({ events }: { events: readonly EventItem[] }) {
  // The design's "Calendar" button is left out until a calendar page exists (D-25).
  return (
    <Card title="Upcoming Events">
      <EventList items={events} />
    </Card>
  );
}

/* ── ILT ── */

export function IltManHoursCard({ completed, planned, percent, sessions }: { completed: number; planned: number; percent: number; sessions: { completed: number; upcoming: number } }) {
  return (
    <Card title="ILT Man-hours">
      <div className="flex items-center gap-6 rounded-xl bg-surface-page p-4">
        <RingProgress value={percent} label={`${percent}% of planned ILT man-hours completed`} size={96} thickness={9} center={<span className="text-2xl font-bold text-fg">{percent}%</span>} />
        <dl className="m-0 space-y-2">
          <div>
            <dt className="text-[13px] text-fg-secondary">Completed</dt>
            <dd className="m-0 text-xl font-bold text-fg">{completed}h</dd>
          </div>
          <div>
            <dt className="text-[13px] text-fg-secondary">Planned</dt>
            <dd className="m-0 text-xl font-bold text-fg">{planned}h</dd>
          </div>
        </dl>
      </div>
      <IltSessionTiles {...sessions} />
    </Card>
  );
}

export function IltSessionTiles({ completed, upcoming, heading = true }: { completed: number; upcoming: number; heading?: boolean }) {
  return (
    <div className={cn(heading && 'mt-5 border-t border-border pt-5')}>
      {heading && <h3 className="m-0 mb-3 text-base font-semibold text-fg">ILT Session</h3>}
      <div className="grid grid-cols-2 gap-3">
        <StatTile tone="green" value={completed} label="Completed" />
        <StatTile tone="blue" value={upcoming} label="Upcoming" />
      </div>
    </div>
  );
}

/* ── My Skills ── */

/** `to`: where the card's open link goes (the learner's My Skills page). */
export function MySkillsCard({ skills, to }: { skills: SkillsSummary; to?: string }) {
  const total = skills.achieved + skills.inProgress + skills.notStarted;
  const pct = total ? Math.round((skills.achieved / total) * 100) : 0;
  const allDone = total > 0 && skills.achieved === total;
  const notStarted = skills.achieved === 0 && skills.inProgress === 0;
  return (
    <Card title="My Skills" subtitle="Your competency progress" to={to} toLabel="Open My Skills">
      {skills.careerPath ? (
        <CareerPath current={skills.currentRole} {...skills.careerPath} />
      ) : (
        <div className="flex items-center gap-3 rounded-lg border border-border bg-surface-page px-4 py-3">
          <span className="flex size-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
            <Briefcase aria-hidden className="size-[18px]" />
          </span>
          <div>
            <p className="m-0 text-xs text-fg-secondary">Current role</p>
            <p className="m-0 text-sm font-semibold text-fg">{skills.currentRole}</p>
          </div>
        </div>
      )}
      <div className="mt-4 flex items-center gap-4">
        <RingProgress
          value={total ? (skills.achieved / total) * 100 : 0}
          secondary={total ? (skills.inProgress / total) * 100 : 0}
          label={`${pct}% of current role skills achieved`}
          size={96}
          thickness={10}
          center={
            <>
              <span className="text-xl font-bold leading-none text-fg">{pct}%</span>
              <span className="text-[11px] text-fg-secondary">achieved</span>
            </>
          }
        />
        <div className="min-w-0">
          <h3 className="m-0 text-sm font-semibold text-fg">Current role skills</h3>
          <p className="m-0 mt-0.5 text-[13px] text-fg-secondary">
            {skills.achieved} of {total} assigned skills achieved
          </p>
          {skills.nextRoleReady && !allDone && !notStarted && (
            <p className="m-0 mt-1.5 inline-block rounded-full bg-primary-soft px-2 py-0.5 text-xs text-primary-strong">
              Next role: {skills.nextRoleReady.ready} of {skills.nextRoleReady.total} skills ready
            </p>
          )}
        </div>
      </div>
      {allDone ? (
        <div className="mt-4 flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3">
          <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-green-700" />
          <div>
            <p className="m-0 text-sm font-semibold text-green-800">All skills achieved</p>
            <p className="m-0 text-[13px] text-green-800">You have met all the skill requirements for your current role</p>
          </div>
        </div>
      ) : (
        <ul aria-label="Skills by status" className="m-0 mt-4 grid list-none grid-cols-3 gap-2.5 p-0">
          <SkillCount value={skills.achieved} label="Achieved" swatch="bg-chart-green" />
          <SkillCount value={skills.inProgress} label="In progress" swatch="bg-chart-blue" />
          <SkillCount value={skills.notStarted} label="Yet to start" swatch="border border-fg-muted bg-white" />
        </ul>
      )}
    </Card>
  );
}

function SkillCount({ value, label, swatch }: { value: number; label: string; swatch: string }) {
  return (
    <li className="rounded-lg border border-border px-3 py-2">
      <span className="block text-xl font-bold text-fg">{value}</span>
      <span className="flex items-center gap-1.5 text-xs text-fg-secondary">
        <span aria-hidden className={cn('size-2 rounded-sm', swatch)} />
        {label}
      </span>
    </li>
  );
}

function CareerPath({ current, name, next, future }: { current: string; name: string; next: string; future: string }) {
  const steps = [
    { role: current, note: 'Current role', state: 'current' },
    { role: next, note: 'Next role', state: 'next' },
    { role: future, note: 'Future role', state: 'future' },
  ] as const;
  return (
    <div className="rounded-lg border border-border bg-surface-page px-4 py-3">
      <p className="m-0 flex justify-between text-xs text-fg-secondary">
        <span>Career path</span>
        <span className="font-semibold text-fg">{name}</span>
      </p>
      <ol aria-label={`Career path: ${name}`} className="relative m-0 mt-3 grid list-none grid-cols-3 p-0">
        <span aria-hidden className="absolute left-[16.6%] right-[16.6%] top-[9px] h-0.5 bg-[linear-gradient(to_right,var(--color-primary)_50%,var(--color-chart-track)_50%)]" />
        {steps.map((s) => (
          <li key={s.state} aria-current={s.state === 'current' ? 'step' : undefined} className="relative flex flex-col items-center text-center">
            <span
              aria-hidden
              className={cn(
                'size-5 rounded-full border-2 bg-white',
                s.state === 'future' ? 'border-fg-disabled' : 'border-primary',
                s.state === 'current' && 'ring-2 ring-primary-border',
              )}
            />
            <span className="mt-1.5 text-xs font-semibold text-fg">{s.role}</span>
            <span className={cn('text-xs', s.state === 'current' ? 'text-primary-strong' : 'text-fg-muted')}>{s.note}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
