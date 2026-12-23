# Migration Plan — Unified LMS

**Status:** PROPOSAL, awaiting approval. Follows the AGENTS.md workflow for every phase:
Audit → Propose → Approve → Implement → Validate → Review → Commit.
**Rule for every phase:** code is *copied* from sources into Unifiedlms; sources are never edited, moved or deleted.

---

## 1. Ordering principles
1. **Foundation first:** tokens, design system and shell before any module.
2. **Lowest-risk modules first:** those already on `saas/` and with tests prove the module contract cheaply.
3. **Largest restyle last:** V1 (Figma Make legacy) and CM (global CSS) need the most rework.
4. **One module per phase**, each ending with feature-parity validation against its source.

## 2. Phases

| Phase | Scope | Source | Why here | Exit criteria (validation) |
|---|---|---|---|---|
| **0. Decisions** ✅ (see DECISIONS.md; open: Q-03 editor base, Q-04 training requests) | Approve architecture (D), stack versions, pnpm vs npm, primary colour, sidebar model, font, density, brand name, canonical repos (Competency, AICreateCoursePage) | this audit | Unblocks token freeze | Written approval; ADRs in `docs/adr/` |
| **1. Scaffold** ✅ 2026-12-18 (baseline build of each source module, R-15, deferred to the phase that migrates it) | Vite + React + TS + Tailwind 4 + Router; oxlint; Storybook 10 + a11y; Playwright; folder skeleton | toolchain from CR/CO | Empty but buildable | `build`, `typecheck`, `lint`, `build-storybook` pass |
| **2. Design system** ✅ 2026-12-18 (tokens + 25 components + Foundations; `ui/*` primitives deferred to the module that needs them; follow-ups F-01–F-03 in DECISIONS.md) | Tokens (primitive → semantic, CSS vars, Tailwind `@theme`); port the 25 `saas/` components and stories; re-theme only the `ui/*` primitives actually needed; Foundations stories | CA `saas/`, `stories/tokens.ts`, CLAUDE.md rules; FIG for direction | Single source of truth before modules land | All stories pass axe with zero WCAG 2.2 AA violations; token contrast script passes |
| **3. Shell and platform** ✅ 2026-12-18 (D-15; all 3 source accounts sign in, role guards redirect, tested in Playwright with a test-only module; tenant context is the signed-in user's organisation) | AppShell (white SaaS `AppSidebar` per D-11 + `AppHeader` + FIG-style page tabs), mock auth/session, unified Role model, tenant context, namespaced storage (keeps existing keys), ErrorPage/EmptyState, demo RoleSwitcher, module contract loader | LMS AuthContext + ProtectedRoute, CR RoleContext, SVU ErrorPage | Every module plugs into this | Login with all existing mock users works; role-guarded routes redirect correctly |
| **4. E-Commerce** (pilot) ✅ 2026-12-18 (D-16, D-17; 13 routes, check-calc, re-theme, persistence and admin↔learner order flow covered by Playwright and axe) | admin + learner flows, `domain/` store, `check-calc` script | EC | Already on `saas/`, React 18, small (50 TSX), clean architecture, so it is the best test of the contract | All 13 routes reachable under the new prefixes; `check-calc` passes; theme switched from orange to approved tokens; cart and orders persist under `axle-ecommerce-v1` |
| **5. AI Coach** ✅ 2026-12-18 (D-18; 3 routes, model.test 7/7, source specs rewritten as 13 Playwright tests incl. role guards, DOCX/TXT/PDF upload and axe) | coach screen, model, tests | CO | Small (430 lines), already `saas/`, has node + Playwright tests | `model.test.ts` 7/7; 3 Playwright specs adapted and passing |
| **6. AI Credits** ✅ 2026-12-18 (D-19; 3 routes, role behaviour kept via the demo role control, 11 Playwright tests incl. live role switch, top-up, plan creation, Org Admin inactivation and axe) | tenant credits, plans, monitoring, org dashboard | CR `/ai-credits` subtree only | `saas/`-based; introduces credit_manager/org_admin roles | All 3 routes plus role switch behaviour preserved |
| **7. Content Authoring** ✅ 2026-12-18 (7a: D-20, D-21, D-22; 5 routes under `/authoring`, Save Draft and Edit reopen the editor, 2 source specs ported and 4 rewritten. 7b: D-23 publish records the course; D-24 code.zip extras: course details, Layout & Branding, section tools; music upload and slide duration already present. 22 Playwright tests incl. axe on every page, the editor and its open panels) | dashboard, courses, AI create wizard and editor, translations, SCORM ZIP | CA (canonical); **merge** LMS `AICreateCoursePage` extras only after the decision in R-04 | Large but already `saas/` and covered by 5 Playwright specs | 5 Playwright specs pass; licence/publish/download rules unchanged; `authoring-courses-v1` data loads |
| **8. Role dashboards (new)** ✅ 2026-12-21 (D-25, D-26, D-27; module `dashboards` at `/dashboard`, Home for 5 roles; 8a widget set + Dashboard tab for every role, 8b Trainer Training Analytics, 8c Reporting Manager My Team + Team Report, 8d Admin Report; 19 Playwright tests incl. axe on every page and 1024/768 widths) | Admin (+Report), Trainer, Reporting Manager (+Team Report, My Team / Team Skill Insight), Learner (+My Skills) | FIG "Final design" | New scope; builds the widget set (StatTile, Donut, Bar, RankedList, EventList) on the DS | Visual QA against FIG frames at 1440 px; responsive at 1024/768; a11y clean. Uses **FIG mock values only**, no cross-module data wiring until approved |
| **9. Surveys** ✅ 2026-12-21 (D-28; two modules sharing one store: `survey-admin` at `/admin/surveys` for Org Admin, `my-surveys` at `/surveys` for Learner; 9a learner list/take/response, 9b admin list/templates/details with CSV exports, 9c two-step builder; 23 Playwright tests incl. axe on every page) | SVA admin (list, builder, details) + SVU learner (my surveys, take, response) in one module with a shared `Question`/`QuestionType` model | SVA + SVU live pages only | V1 code, so restyle onto DS components; the two halves are designed to meet (same question types and IDs) | Every builder feature retained (7 question types, templates, audience tabs, exclusions, schedule, reminders, anonymous, save-as-template, validation); take/save draft/clear/submit; CSV export |
| **10. LMS hub remainder** ✅ 2026-12-21 (D-29; 10a AI Course Generator and AI Quiz Generator, 10b PPT/PDF to SCORM and License Info, 10c Profile at `/profile` for every role; Resume dropped, Site Administration not needed, Training Request parked (Q-04), E-Commerce/Coupons covered by EC; 10 Playwright tests incl. axe) | SiteAdmin, Login, Profile, Resume, AI Quiz Generator, AI Course Generator, CreateCoursePage (react-dnd), course tables, LicenseInfo | LMS (code.zip) | Largest V1 restyle; depends on content-authoring decisions | Feature checklist per page signed off. **Not migrated:** Make `CompetencyManagementPage` (obsolete, user-confirmed); `EcommercePage`/`CouponManagementPage` once parity with EC is confirmed |
| **11. Competency** ✅ 2026-12-21 (D-30; three modules sharing `axle-competency-v1`: `/admin/competency` for Org Admin, `/team/competency` for Reporting Manager, `/competency` for Learner; `.cm` CSS scoped with DS colours, exceljs loaded on XLSX export only; source tests replaced by 12 new Playwright tests incl. axe, 1,005 employees, style leakage) | admin library and assignment, reports, proofs, manager and learner views | `mail2tamil2-eng/competency` (canonical, D-06) | Largest CSS risk: 8.6k lines of global `.cm-*` CSS must be scoped first, then gradually mapped to DS | 3 Playwright specs pass; `axle-competency-v1` data loads; 1,005-employee selection still performant; no CSS leakage into other modules (visual regression on 2 other modules) |
| **12. Consolidation** ✅ 2026-12-23 (D-31; every module's pages lazy behind `SuspenseOutlet`, startup JS 1,018 → 639 kB; approved dependency list in README; shared download helper, `notify` everywhere, one authoring dialog helper, `PageTabs` and `ShellRouteHandle` out of the shell; `SAAS` and dead competency/AI Credits code removed; nav: clearer labels, Course Creator and Credit Manager homes) | Remove duplicated helpers, dead primitives and unused dependencies; nav information architecture review; docs | – | After everything is in | Dependency list matches the approved list; bundle split per module (lazy routes) |

**Out of scope (separate decision):** `Lms-website` (public marketing site; possible future "Pre-login Homepage"), `axle-studio` (superseded), `Aras` (excluded by user), TrainingRequest pages (unrouted; confirm intent).

## 3. Per-module migration checklist (applied in each phase)
1. Snapshot the source commit or zip hash in `docs/migration/<module>.md`.
2. List live routes, features and mock data (from this audit) as a **parity checklist**.
3. Copy only live code plus its dependencies; leave dead pages, `.backup` files and unused `imports/`.
4. Replace the shell with AppShell; prefix routes; register the module contract.
5. Swap ad hoc UI for DS components **without changing workflow or copy**. Note every visual change and its reason (AGENTS.md rule 5).
6. Keep mock data shapes; wrap persistence in `platform/storage` with the **same keys**.
7. Port the module's tests; add a smoke Playwright test.
8. Validate against the parity checklist; review; commit.

## 4. Role mapping (proposal)

| Unified role | LMS | CR | EC | CO | CM | SVA/SVU | FIG |
|---|---|---|---|---|---|---|---|
| `site_admin` | `site_admin` | `site-admin` | – | – | – | – | Admin |
| `tenant_admin` | – | `org-admin` | `admin` | Org Admin / Tenant Admin | Administrator | "Manager" (header text) | Admin |
| `credit_manager` | – | `credit-manager` | – | – | – | – | – |
| `course_creator` | `course_creator` | – | – | Course Creator | – | – | – |
| `trainer` | – | – | – | – | – | – | Trainer |
| `reporting_manager` | – | – | – | – | Reporting manager | – | Rep. Manager |
| `learner` | – | – | `learner` | Learner | Learner | "User" | Learner |

## 5. Effort indication (relative)
S = days, M = ~1 week, L = 2+ weeks of focused work with review cycles.
Phase 1 S · 2 M · 3 M · 4 S · 5 S · 6 S–M · 7 L · 8 M–L · 9 M · 10 L · 11 L · 12 M.
