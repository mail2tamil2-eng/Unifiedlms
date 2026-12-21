import type { ReactNode } from 'react';
import { Award, Trophy } from 'lucide-react';
import { BarChart, CardSection, ChartLegend, DonutChart, EventList, LineChart, ProgressRow, StatTile, StatTileGrid, chartColor } from '@/design-system';
import {
  activityDistribution,
  adminCoursesAtRisk,
  adminEvents,
  courseCompletion,
  courseOverview,
  enrollmentCompletions,
  gamification,
  iltSessions,
  learningHours,
  platformActivity,
  topLearners,
  trendingCourses,
  userOverview,
  usersAtRisk,
} from '../data';
import { CompletionDonut, CourseOverviewTiles, PeriodLabel, RiskList, TopLearnersList, UsersAtRiskBlock, coursesAtRiskItems } from '../widgets/analytics';
import { Card } from '../widgets/Card';
import { IltSessionTiles, LearningHoursCard } from '../widgets/personal';

/** Admin "Report" tab (Figma: Admin dashboard design, Report tab). Sample values only (D-25). */
export default function AdminReport() {
  const e = enrollmentCompletions;
  const distribution = [
    { label: 'Sessions', value: activityDistribution.sessions, color: chartColor.blue },
    { label: 'SCORM Modules', value: activityDistribution.scormModules, color: chartColor.green },
    { label: 'Assignments', value: activityDistribution.assignments, color: chartColor.amber },
  ];
  const activity = [
    { label: 'Login Count', color: chartColor.blue, values: platformActivity.logins },
    { label: 'Completion Count', color: chartColor.green, values: platformActivity.completions },
  ];
  return (
    <>
      <h1 className="sr-only">Report</h1>
      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <Card title="Course Overview">
          <CourseOverviewTiles {...courseOverview} />
          <CardSection title="ILT Session">
            <IltSessionTiles {...iltSessions} heading={false} />
          </CardSection>
        </Card>
        <Card title="Course Completion">
          <CompletionDonut {...courseCompletion} label="Course completion" />
        </Card>
        <Card title="Enrollment Completions">
          <BarChart
            label="Enrollment completions"
            ticks={[0, 150, 300, 450, 600]}
            height={220}
            barWidth={40}
            data={[
              { label: 'Enrolled', values: [e.enrolled], color: chartColor.violet },
              { label: 'Completed', values: [e.completed], color: chartColor.green },
              { label: 'In Progress', values: [e.inProgress], color: chartColor.blue },
              { label: 'Not Start', values: [e.notStarted], color: chartColor.neutral },
            ]}
          />
        </Card>

        <Card title="User At Risk" action={<PeriodLabel />}>
          <UsersAtRiskBlock {...usersAtRisk} />
          <CardSection title="User Overview">
            <StatTileGrid>
              <StatTile tone="blue" value={userOverview.total.toLocaleString('en-US')} label="Total Users" />
              <StatTile tone="green" value={userOverview.active.toLocaleString('en-US')} label="Active Users" />
              <StatTile tone="violet" value={userOverview.live} label="Live Users" />
            </StatTileGrid>
          </CardSection>
        </Card>
        <Card title="Courses At Risk">
          <RiskList items={coursesAtRiskItems(adminCoursesAtRisk, 'Expiring in 7 Days').map((i) => (i.tone === 'violet' ? { ...i, tone: 'gray' as const } : i))} />
        </Card>
        <LearningHoursCard hours={learningHours} />

        <div className="grid gap-6 lg:col-span-2 xl:col-span-3 xl:grid-cols-2">
          <Card title="Platform Activity" action={<PeriodLabel />}>
            <ChartLegend inline className="mb-4" items={activity} />
            <LineChart label="Platform activity by day, last 7 days" xLabels={platformActivity.days} ticks={[0, 20, 40, 60, 80]} series={activity} height={200} />
            <p className="m-0 mt-1 text-center text-xs text-fg-muted">Day</p>
          </Card>
          <Card title="Trending Courses (Last 7 days)">
            <ol className="m-0 flex list-none flex-col gap-5 p-0">
              {trendingCourses.map((c, i) => (
                <li key={c.title} className="flex items-start gap-4">
                  <span className="w-3 pt-px text-[13px] text-fg-muted">{i + 1}</span>
                  <ProgressRow className="flex-1" label={c.title} value={c.share} />
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <Card title="Activity Distribution" action={<PeriodLabel />}>
          <DonutChart label="Activity distribution" data={distribution} size={168} thickness={24} className="mx-auto my-2" />
          <ChartLegend className="mt-6" items={distribution.map((d) => ({ ...d, value: d.value.toLocaleString('en-US') }))} />
        </Card>
        <Card title="Upcoming Events">
          <EventList items={adminEvents} showDays />
        </Card>
        <Card title="Gamification">
          <div className="grid grid-cols-2 gap-3">
            <GamificationTile icon={<Award aria-hidden className="size-6 text-green-700" />} value={gamification.certificates} label="Certificates" tone="green" />
            <GamificationTile icon={<Trophy aria-hidden className="size-6 text-blue-700" />} value={gamification.badges.toLocaleString('en-US')} label="Badges" tone="blue" />
          </div>
          <CardSection title="Top Learners" className="border-t-0 pt-0">
            <TopLearnersList learners={topLearners} label="Top learners" />
          </CardSection>
        </Card>
      </div>
    </>
  );
}

function GamificationTile({ icon, value, label, tone }: { icon: ReactNode; value: ReactNode; label: string; tone: 'green' | 'blue' }) {
  return (
    <div className={`flex items-center gap-3 rounded-lg px-4 py-3 ${tone === 'green' ? 'bg-green-50' : 'bg-blue-50'}`}>
      {icon}
      <div>
        <p className="m-0 text-xl font-bold leading-tight text-fg">{value}</p>
        <p className="m-0 text-xs text-fg-secondary">{label}</p>
      </div>
    </div>
  );
}
