# Role dashboards module

New in Phase 8 (no source code): built from the Figma **New Dashboard → "Final design"** frames, with the
frames' sample values only (`data.ts`). Nothing is read from other modules yet. See DECISIONS.md D-25 to D-27.

It is **Home** for Site Admin, Org Admin, Trainer, Reporting Manager and Learner (contract field `homeFor`):
the sidebar's Home opens `/dashboard`, and `/` forwards there. Since Phase 12 the Course Creator's Home is the
Content Authoring dashboard and the Credit Manager's is Credit Management (D-31).

| Page | Path | Roles | Figma frame |
|---|---|---|---|
| Dashboard (personal: courses, leaderboard, learning hours, current course, certificate, and a role row) | `/dashboard` | all five | Learner Dashboard – with My Skills · Trainer design · Rep. Manager |
| Report | `/dashboard/report` | Site Admin, Org Admin | Admin dashboard design (Report tab) |
| Training Analytics | `/dashboard/training-analytics` | Trainer | Trainer design (Training Analytics tab) |
| My Team | `/dashboard/my-team` | Reporting Manager | Rep.Manager – My Team with Team Skill Insight |
| Team Report (no tabs; from My Team's Course Completions) | `/dashboard/my-team/report` | Reporting Manager | Rep.Manager Team Report |

The second row of the Dashboard differs by role: Learner gets My Skills, Courses Expected to Expire and
Upcoming Events; Trainer gets Upcoming Events, Courses Expected to Expire and ILT Man-hours; Reporting Manager
and Admins get Courses Expected to Expire and Upcoming Events.

## Built on the design system
Charts (`DonutChart`, `RingProgress`, `BarChart`, `LineChart`, `SegmentBar`, `ChartLegend`) and widgets
(`DashboardCard`, `StatTile`, `MetricRow`, `RankedList`, `EventList`, `ProgressRow`, `AlertFlag`) live in
`@/design-system`, with chart colour tokens (D-26). Module-specific widgets are in `widgets/`.

## Not built yet (no destination exists; D-25)
My Courses tab (Phase 10), the cards' open icons (except Course Completions → Team Report and My Skills → `/competency`), Resume Course,
Calendar, Start your first skill, View all / Review all (Competency, Phase 11), Download as Excel, Mail links, and
the period menus (one period of sample data).

## Tests
`tests/dashboards.spec.ts`: every role's tabs, widgets and values, navigation to the Team Report, role guards,
axe on every page, and no sideways scrolling at 1024 and 768 px. Stories: `Modules/Dashboards`.
