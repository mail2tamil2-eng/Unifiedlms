# Competency module

Migrated in Phase 11 from `mail2tamil2-eng/competency` (canonical, D-06; commit `db4fbef`). The source was one page
with an Administrator / Manager / Learner view switch; here each view belongs to a role. See DECISIONS.md D-30.

| Page | Path | Role | Source |
|---|---|---|---|
| Competency Framework | `/admin/competency` | Org Admin | CompetencyLibrary (create, bulk upload, edit, skills) |
| Library Settings | `/admin/competency/settings` | Org Admin | LibrarySettings (categories, levels) |
| Role Mapping | `/admin/competency/role-mapping` | Org Admin | Workflows `RoleMapping`, AssignmentConfiguration, AssignmentSkills, ManualAudience |
| User Level Update | `/admin/competency/user-levels` | Org Admin | LearnerProgress |
| Role Progression | `/admin/competency/role-progression` | Org Admin | CareerProgressionConfig |
| Reports | `/admin/competency/reports` | Org Admin | AdminReports (two reports, CSV) |

Manager (11b) and learner (11c) screens follow.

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
admin tab and the main dialogs, and no style leakage into Surveys or E-Commerce.
