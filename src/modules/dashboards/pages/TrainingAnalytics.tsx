import { CardSection, ChartLegend, DonutChart, MetricRow, SegmentBar, StatTile, StatTileGrid, chartColor, cn } from '@/design-system';
import {
  assignedCourses,
  attendance,
  courseLearningHours,
  iltEffort,
  learningHours,
  learningPulse,
  mentees,
  menteesAtRisk,
  trainerCompletion,
  trainerCoursesAtRisk,
  trainerIlt,
} from '../data';
import { AnalyticsSection, CourseOverviewTiles, LearningPulseChart, RiskList, coursesAtRiskItems, usersAtRiskItems } from '../widgets/analytics';
import { Card } from '../widgets/Card';
import { LearningHoursCard } from '../widgets/personal';

/** Trainer "Training Analytics" tab (Figma: Trainer design, third tab). Sample values only (D-25). */
export default function TrainingAnalytics() {
  const completion = [
    { label: 'Completed', value: trainerCompletion.completed, color: chartColor.green },
    { label: 'In Progress', value: trainerCompletion.inProgress, color: chartColor.blue },
    { label: 'Not Started', value: trainerCompletion.notStarted, color: chartColor.neutral },
  ];
  const total = completion.reduce((s, d) => s + d.value, 0);
  const pct = Math.round((trainerCompletion.completed / total) * 100);
  return (
    <>
      <h1 className="sr-only">Training Analytics</h1>

      <AnalyticsSection title="E-Learning Courses" dot="bg-red-600">
        <Card headingLevel={3} title="Assigned Courses Overview">
          <CourseOverviewTiles {...assignedCourses} />
        </Card>
        <Card headingLevel={3} title="Course Completion Progress">
          <DonutChart
            label="Course completion progress"
            data={completion}
            size={136}
            thickness={20}
            className="mx-auto"
            center={<span className="text-base font-bold text-fg">{pct}%</span>}
          />
          <ChartLegend inline className="mt-4 justify-center" items={completion} />
          <CardSection title="Course Learning Hours">
            <MetricRow accent tone="blue" label="E-Learning" value={`${courseLearningHours.eLearning}h`} size="md" />
          </CardSection>
        </Card>
        <Card headingLevel={3} title="Courses at Risk">
          <RiskList accent items={coursesAtRiskItems(trainerCoursesAtRisk)} />
        </Card>
      </AnalyticsSection>

      <AnalyticsSection title="ILT Trainings" dot="bg-blue-600">
        <Card headingLevel={3} title="ILT Sessions">
          <StatTileGrid>
            <StatTile tone="gray" toneValue align="center" value={<span className="text-green-700">{trainerIlt.completed}</span>} label="Completed" />
            <StatTile tone="gray" align="center" value={<span className="text-blue-700">{trainerIlt.upcoming}</span>} label="Upcoming" />
            <StatTile tone="gray" align="center" value={<span className="text-violet-700">{trainerIlt.hidden}</span>} label="Hidden" />
          </StatTileGrid>
          <CardSection title="ILT Training">
            <MetricRow label="Total ILT Trainings" value={<span className="text-amber-700">{trainerIlt.totalTrainings}</span>} size="md" />
          </CardSection>
        </Card>
        <Card headingLevel={3} title="Attendance">
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            <AttendanceRow label="Pending" value={attendance.pending} tone="amber" />
            <AttendanceRow label="Completed" value={attendance.completed} tone="green" />
          </ul>
        </Card>
        <Card headingLevel={3} title="ILT Training Effort">
          <div className="grid grid-cols-2 gap-3">
            <EffortTile value={`${iltEffort.completedHours}h`} label="Completed Hours" tone="green" />
            <EffortTile value={`${iltEffort.assignedHours}h`} label="Assigned Hours" tone="blue" />
          </div>
          <ul className="m-0 mt-5 flex list-none flex-col gap-4 p-0">
            {iltEffort.byType.map((t) => (
              <li key={t.type}>
                <p className="m-0 mb-2 text-[13px] text-fg-body">{t.type}</p>
                <SegmentBar
                  label={`${t.type}: about ${t.completedShare}% of assigned hours completed`}
                  data={[
                    { label: 'Completed hours (%)', value: t.completedShare, color: chartColor.green },
                    { label: 'Assigned hours not yet completed (%)', value: 100 - t.completedShare, color: chartColor.blue },
                  ]}
                />
              </li>
            ))}
          </ul>
          <ChartLegend
            inline
            className="mt-4"
            items={[
              { label: 'Completed Hours', color: chartColor.green },
              { label: 'Assigned Hours', color: chartColor.blue },
            ]}
          />
        </Card>
      </AnalyticsSection>

      <AnalyticsSection title="My Mentees" dot="bg-green-600">
        <Card headingLevel={3} title="Total Mentees">
          <div className="grid grid-cols-3 gap-3">
            <StatTile tone="green" toneValue layout="inline" value={mentees.total} label="Total" />
            <StatTile tone="amber" toneValue layout="inline" value={mentees.active} label="Active" />
            <StatTile tone="red" toneValue layout="inline" value={mentees.inactive} label="Inactive" />
          </div>
          <CardSection title="Mentees at Risk" action={<span className="text-[13px] text-fg-secondary">Last 7 Days</span>}>
            <RiskList accent items={usersAtRiskItems(menteesAtRisk, { idle: 'Idle Users', overdue: 'Overdue Users' })} />
          </CardSection>
        </Card>
        <Card headingLevel={3} title="Mentees Learning Pulse">
          <LearningPulseChart {...learningPulse} label="Mentees by completion" />
        </Card>
        <LearningHoursCard hours={learningHours} title="Mentees Learning Hours" headingLevel={3} />
      </AnalyticsSection>
    </>
  );
}

function AttendanceRow({ label, value, tone }: { label: string; value: number; tone: 'amber' | 'green' }) {
  return (
    <li className={cn('flex items-center justify-between rounded-lg border px-4 py-5', tone === 'amber' ? 'border-amber-200 bg-amber-50' : 'border-green-200 bg-green-50')}>
      <span className="text-sm text-fg">{label}</span>
      <span className={cn('rounded-full px-2.5 py-0.5 text-sm font-semibold text-white', tone === 'amber' ? 'bg-accent-strong' : 'bg-success-strong')}>{value}</span>
    </li>
  );
}

function EffortTile({ value, label, tone }: { value: string; label: string; tone: 'green' | 'blue' }) {
  return (
    <div className={cn('flex items-baseline gap-2 rounded-lg border border-border border-l-[3px] px-3 py-2.5', tone === 'green' ? 'border-l-emerald-600' : 'border-l-blue-600')}>
      <span className={cn('text-xl font-bold', tone === 'green' ? 'text-green-700' : 'text-blue-700')}>{value}</span>
      <span className="text-xs text-fg-secondary">{label}</span>
    </div>
  );
}
