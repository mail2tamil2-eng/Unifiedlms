# Competency module

Migrated in Phase 11 from `mail2tamil2-eng/competency` (canonical, D-06; commit `db4fbef`). The source was one page
with an Administrator / Manager / Learner view switch; here each view is a module for one role, and the three share
`axle-competency-v1`. See DECISIONS.md D-30.

| Page | Path | Role | Source |
|---|---|---|---|
| Competency Framework | `/admin/competency` | Org Admin | CompetencyLibrary (create, bulk upload, edit, skills) |
| Library Settings | `/admin/competency/settings` | Org Admin | LibrarySettings (categories, levels) |
| Role Mapping | `/admin/competency/role-mapping` | Org Admin | Workflows `RoleMapping`, AssignmentConfiguration, AssignmentSkills, ManualAudience |
| User Level Update | `/admin/competency/user-levels` | Org Admin | LearnerProgress |
| Role Progression | `/admin/competency/role-progression` | Org Admin | CareerProgressionConfig |
| Reports | `/admin/competency/reports` | Org Admin | AdminReports (two reports, CSV) |
| Team Skill Progress: all reportees | `/team/competency` | Reporting Manager | ManagerProgress (CSV and XLSX export) |
| One reportee's skills | `/team/competency/reportee?person=<id>` | Reporting Manager | ManagerProgress, ManagerReview (update level) |
| Proof submissions | `/team/competency/proofs` | Reporting Manager | ManagerProofs, ManagerReview (approve, reject) |

The sidebar badge on Team Skill Progress counts proofs awaiting review (`badges.ts`; the source showed this from
its header bell). XLSX export loads `exceljs` only when used.

| Page | Path | Role | Source |
|---|---|---|---|
| My Learning (skill and competency views, Submit Proof) | `/competency` | Learner | Workflows `Learning` |
| Skill Progress Report | `/competency/report` | Learner | LearnerSkillReport |

The learner picker ("Ananya R. · Sales") is the source's demo control: the session user is not linked to an employee.

## Structure
- `source/`: the source's `src/app/competency` files, changed only where needed (imports, unused code, links,
  colours and contrast); `dialog.tsx` replaces the source's shadcn `components/ui/dialog`.
- `CompetencyWorkspace.tsx`: the source's `CompetencyManagementPage` (heading, tabs, saving, reset, plan reconciling).
- `axle.css`: Axle KORP adjustments to the source styles (full-bleed layout, Reset Demo Data, contrast).
- `paths.ts`: URLs for every view.

## Styles
The source CSS (`.cm-*`) is kept and scoped: the global `:root`, `body` and `.app-*` rules were removed, the blues
use the design-system primary tokens, and the source's 14–16px readability type stays inside the module (D-30).

## Data
`localStorage['axle-competency-v1']`, as in the source. The first change saves the demo data; "Reset Demo Data"
restores it. No backend: plans, course progress and proofs are simulated.

## Tests
`tests/competency.spec.ts`: tab URLs, role mapping with 1,005 employees, saving, Reset Demo Data, axe on every
admin tab and the main dialogs, no style leakage into Surveys or E-Commerce; manager level update, CSV/XLSX
export (the XLSX is read back), proof approval and the badge, axe on the manager screens; learner plan and
report, a learner's proof reaching the manager, axe on the learner screens, and all three views at 390px.
