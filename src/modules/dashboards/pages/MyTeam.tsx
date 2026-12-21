import { CardSection, ProgressRow, chartColor } from '@/design-system';
import { iltSessions, learningHours, learningPulse, teamCourseCompletions, teamSkillInsight, teamSummary, teamTopLearners, userCompletion, usersAtRisk } from '../data';
import { dashboardPaths } from '../tabs';
import { CompletionDonut, LearningPulseChart, PeriodLabel, TopLearnersList, UsersAtRiskBlock } from '../widgets/analytics';
import { Card } from '../widgets/Card';
import { IltSessionTiles, LearningHoursCard } from '../widgets/personal';
import { TeamSkillInsight, TeamSummaryTile, teamSummaryIcons } from '../widgets/team';

/** Reporting Manager "My Team" tab (Figma: Rep.Manager – My Team with Team Skill Insight). Sample values only (D-25). */
export default function MyTeam() {
  const c = teamCourseCompletions;
  const completionTotal = c.completed + c.inProgress + c.notStarted;
  const rows = [
    { label: 'Completed', value: c.completed, color: chartColor.green },
    { label: 'In Progress', value: c.inProgress, color: chartColor.blue },
    { label: 'Not Started', value: c.notStarted, color: chartColor.neutral },
  ];
  return (
    <>
      <h1 className="sr-only">My Team</h1>
      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <TeamSummaryTile icon={teamSummaryIcons.total} tone="blue" label="Total Team Members" description="Total Reporting Members" value={teamSummary.total} />
        <TeamSummaryTile icon={teamSummaryIcons.live} tone="green" label="Live Team Members" description="Display count" value={teamSummary.live} />
        <TeamSummaryTile icon={teamSummaryIcons.awaiting} tone="amber" label="Awaiting Approval" description="Awaiting ILT Approvals" value={teamSummary.awaitingApproval} />

        <Card title="Learning Pulse">
          <LearningPulseChart {...learningPulse} label="Team members by completion" />
        </Card>
        <Card title="User At Risk" action={<PeriodLabel />}>
          <UsersAtRiskBlock {...usersAtRisk} />
          <CardSection title="ILT Session">
            <IltSessionTiles {...iltSessions} heading={false} />
          </CardSection>
        </Card>
        <Card title="User Completion">
          <CompletionDonut {...userCompletion} label="User completion" />
        </Card>

        <Card title="Course Completions" to={dashboardPaths.teamReport} toLabel="Open the team report">
          <ul className="m-0 flex list-none flex-col gap-5 p-0">
            {rows.map((r) => (
              <li key={r.label}>
                <ProgressRow
                  label={r.label}
                  value={(r.value / completionTotal) * 100}
                  color={r.color}
                  size="md"
                  trailing={
                    <>
                      {r.value} <span className="text-xs font-normal text-fg-muted">({Math.round((r.value / completionTotal) * 100)}%)</span>
                    </>
                  }
                />
              </li>
            ))}
          </ul>
          <p className="m-0 mt-auto flex items-center justify-between border-t border-border pt-4 text-sm text-fg-body">
            Total Courses <span className="text-xl font-bold text-fg">{c.totalCourses}</span>
          </p>
        </Card>
        <LearningHoursCard hours={learningHours} title="Team Learning Hours" />
        <Card title="My Team Top Learners">
          <TopLearnersList learners={teamTopLearners} label="My team top learners" />
        </Card>

        <TeamSkillInsight data={teamSkillInsight} />
      </div>
    </>
  );
}
