import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { BarChart, ChartLegend, DataTable, chartColor, type Column } from '@/design-system';
import { teamReport, type TeamReportRow } from '../data';
import { dashboardPaths } from '../tabs';

const columns: Column<TeamReportRow>[] = [
  { key: 'username', header: 'Username', cell: (r) => <span className="font-medium text-fg">{r.username}</span> },
  { key: 'name', header: 'Employee name' },
  { key: 'department', header: 'Department' },
  { key: 'designation', header: 'Designation' },
  { key: 'enrolled', header: 'Course enrolled', align: 'right' },
  { key: 'completed', header: 'Course completed', align: 'right' },
  { key: 'seatTime', header: 'Total seat time' },
  { key: 'team', header: 'Team' },
];

/**
 * Reporting Manager "Team Report" (Figma: Rep.Manager Team Report), opened from My Team's Course
 * Completions card. The chart is drawn from the table's numbers (D-27).
 */
export default function TeamReport() {
  return (
    <section className="rounded-xl border border-border bg-white p-6 shadow-sm">
      <h1 className="m-0 text-xl font-semibold text-fg">Team Report</h1>
      <nav aria-label="Breadcrumb" className="mt-1">
        <ol className="m-0 flex list-none items-center gap-1 p-0 text-[13px] text-fg-secondary">
          <li>
            <Link to={dashboardPaths.myTeam} className="rounded hover:text-primary-strong hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              My Team
            </Link>
          </li>
          <li aria-hidden>
            <ChevronRight className="size-3.5" />
          </li>
          <li aria-current="page">Team report</li>
        </ol>
      </nav>

      <BarChart
        className="mt-6"
        label="Courses by team member"
        yTitle="Courses Status"
        ticks={[0, 20, 40, 60, 80]}
        height={200}
        barWidth={36}
        series={[
          { label: 'Completed', color: chartColor.green },
          { label: 'Enrolled, not completed', color: chartColor.blue },
        ]}
        data={teamReport.map((r) => ({ label: r.username, values: [r.completed, r.enrolled - r.completed] }))}
      />
      <ChartLegend
        inline
        className="mt-4 justify-center"
        items={[
          { label: 'Enrolled, not completed', color: chartColor.blue },
          { label: 'Completed', color: chartColor.green },
        ]}
      />

      <div className="mt-8">
        <DataTable caption="Team members' course progress" columns={columns} rows={[...teamReport]} rowKey={(r) => r.username} density="compact" striped />
      </div>
    </section>
  );
}
