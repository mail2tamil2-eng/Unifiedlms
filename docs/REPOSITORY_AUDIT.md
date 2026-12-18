# Repository Audit — Unified LMS

**Task:** 001, Complete LMS repository audit (audit only)
**Date:** 2026-12-17
**Scope:** Read-only inspection. No source project was modified, installed, moved or merged. Uploads were unpacked and GitHub repos were shallow-cloned into a temporary scratch area outside this repository.

---

## 1. Sources inspected

### 1.1 Inventory

| # | Module (working name) | Source | Origin | Last change | Status |
|---|---|---|---|---|---|
| 1 | **Revamp LMS** (course-creator hub) | `code.zip` (upload) | Figma Make export, "Revamp LMS Web Application (Copy)" | export 2026-12-15 | Inspected |
| 2 | **Survey Admin** | `admin.zip` (upload) | Figma Make export, "Survey admin" | export 2026-12-15 | Inspected |
| 3 | **Survey User** (learner) | `SURVEY.zip` (upload) | Figma Make export, "Survey user" | export 2026-12-15 | Inspected |
| 4 | **Content Authoring / AI SCORM Generation** | `mail2tamil2-eng/Content-creation` → `Downloads/Content Authoring tool/Ai Scorm Generation/` | Figma Make → Claude Code | 2026-10-21 | Inspected |
| 5 | **AI Credit Management** | `mail2tamil2-eng/ai-credit-management` | Fork of #4, upgraded to React 19 | 2026-10-30 | Inspected |
| 6 | **AI Coach** | `mail2tamil2-eng/Ai-coach` | Fork of #5 | 2026-10-29 | Inspected |
| 7 | **E-Commerce** | `mail2tamil2-eng/E-commerce` | New app built with #4's `saas/` library | 2026-12-08 | Inspected |
| 8 | **Competency Management** (later fork, *not canonical*, D-06) | `mta82645ta-maker/Compentecy-review` | Fork of #9 (owned by a different GitHub account) | 2026-11-13 | Inspected |
| 9 | **Competency Management** (**canonical**, D-06) | `mail2tamil2-eng/competency` | Figma Make → Claude Code | 2026-11-03 | Inspected (compared against #8) |
| 10 | **Axle Studio** (early survey prototype) | `mail2tamil2-eng/axle-studio` | Vite JSX starter | 2026-05-28 (initial commit only) | Inspected: superseded by #2 |
| 11 | **Novac Learning website** | `mail2tamil2-eng/Lms-website` | Vite JSX marketing site | 2026-12-16 | Inspected: marketing site, not an app module |

**Total inspected: 11 sources (3 uploads + 8 GitHub repos).**
**Distinct product modules that belong in the app: 8** (#1–#8). #9 is an older copy of #8; #10 and #11 sit outside the app shell (see §4).

### 1.1b Design source (Figma)

| Source | What it contains | How read |
|---|---|---|
| Figma file `New-Dashboard`, branch `ThFQsLN0cWYOcHyjOafgCN`, page "New changes final", section **"Final design"** (node 2593:1980) | Role dashboards: **Admin** (Dashboard / Report tabs), **Trainer** (×3 variants), **Reporting Manager** (+ Team Report, My Team with Team Skill Insight ×2), **Learner** (+ "with My Skills"); widget component sets (My Skills, Team Skill Insight, Top skill gaps, AdminUpcomingEvents, progress rows) | Figma MCP, read-only: screenshots of the section, Learner and Admin frames; layer metadata (names, sizes, text). **Variable definitions could not be read** (the tool needs a live selection in Figma desktop), so token values come from sampled screenshot pixels. |

No code module implements these role dashboards yet. The Revamp LMS `Dashboard` is a course-creator dashboard. This is **new scope**, and it is also the newest design intent.

### 1.2 Not accessed or excluded

| Repo | Reason |
|---|---|
| `mail2tamil2-eng/Aras` | **Excluded at the user's request** ("Aras no need"). It is a design-system monorepo (`@tamilarasan/aras-tokens/ui/patterns`). It was not analysed and is **not** used in any recommendation. |
| `mail2tamil2-eng/Content-Authoring` | **Empty repository** (no commits). The Content Authoring code lives in `Content-creation` instead. |
| `portfolio`, `meal-bot` (private), `Car-Insurance`, `bounce`, `Snake`, `Quantenex`, `Quantenex-old`, `qUANT`, `Quentenx`, `t` | Not LMS modules (judged from repo names); not cloned. **Please tell me if any of them is an LMS module.** |

Nothing else was blocked. Every file in the inspected sources was readable.

---

## 2. Key structural finding

**Every module comes from one ancestor.** Files hash identically across repos (e.g. `AuthContext.tsx`, `EcommercePage.tsx`, `CouponManagementPage.tsx` and 53 shadcn `ui/*` files are byte-identical), which shows they all descend from the Figma Make project **"Revamp LMS Web Application"** (Axle KORP, "Powered by NOVACTECH").

```
Revamp LMS (Figma Make base: React 18, Vite 6, RR 7, shadcn ui/, mock Auth + Course contexts)
├── code.zip ─ Revamp LMS hub (course creator + site admin)                 [#1]
├── admin.zip ─ copy + Survey admin pages; only the survey admin is routed   [#2]
├── SURVEY.zip ─ copy + Survey user pages; only the survey user is routed    [#3]
├── Content-creation ─ adds saas/ design system, Storybook, a11y, tests     [#4]
│   ├── ai-credit-management ─ React 19 / Vite 8 / RR 8 upgrade + credits   [#5]
│   │   └── Ai-coach ─ AI Coach module on the same saas/ library            [#6]
│   └── E-commerce ─ saas/ copied and re-themed orange; clean domain layer  [#7]
└── competency ─ separate CSS system (.cm-*)                                [#9]
    └── Compentecy-review ─ later fixes + admin proofs                      [#8]
```

Consequences:
- Most "different modules" are **the same template with a different feature slice routed in**. Every Figma Make copy also carries the full template's dead pages (Dashboard, CreateCourse, Resume and so on), whether or not they are routed.
- A real shared library already exists: **`components/saas/`** (25 components, all with Storybook stories), byte-identical in #4, #5 and #6 and re-themed in #7.

---

## 3. Per-module findings

### 3.1 Revamp LMS hub (`code.zip`)

| Item | Finding |
|---|---|
| Framework | React **18.3.1**, TypeScript ^5.7 |
| Build | Vite **6.4.6** through `vite.figma.config.ts` (Figma Make wrapper); `@tailwindcss/vite` 4.1.12 |
| Router | `react-router` **7.13.0**, `createBrowserRouter` |
| Package manager | **pnpm 10.34.3** (`.mise.toml`, `pnpm-lock.yaml`); Node 22 |
| Styling | Tailwind v4 utilities with hard-coded colours; `theme.css` is the unmodified shadcn default (`--primary:#030213`), so brand colours never come from tokens. `fonts.css` is empty, so the UI falls back to the system font. 64 `style={{}}` uses. |
| State | `AuthContext` (mock users, `localStorage['lms_user']`), `CourseContext` (courses, licences, publish/republish/download) |
| Routes | `/login`; `/admin` → SiteAdminPage (role `site_admin`); `/` → Layout (role `course_creator`): `dashboard`, `courses`, `resume`, `create-course`, `ai-quiz-generator`, `ai-course-generator`, `ecommerce`, `coupon-management`, `competency-management`, `ai-create-course`, `profile` |
| Layout | `Layout` = fixed `Sidebar` (256 px, collapses to 80 px, `motion` animations, orange active state) + fixed `Header` (80 px tall, search, LicenseInfo, notifications, profile menu) + `main` with `pt-20 p-8` |
| Navigation | 8 sidebar items: Dashboard, My Courses, Resume Editing, AI Quiz Generator, AI Course Generator, E-Commerce, Coupon Management, Competency |
| Mock data | `MOCK_USERS` (admin@lms.com / admin123; creator@acme.com and creator@techco.com / creator123; tenants `tenant-1` and `tenant-2`); `ALL_COURSES` (tenant-scoped); per-page inline arrays |
| Unused dependencies | `@mui/material`, `@mui/icons-material`, `@emotion/*`: **0 imports** in app code. `recharts`, `react-dnd` and others are used only inside `ui/` or `CreateCoursePage`. |
| Notes | **Confirmed by the user:** the Competency page in this Figma Make project (`/competency-management`, `CompetencyManagementPage.tsx`, 1,179 lines; the identical file also exists in Content-creation and ai-credit-management) is **obsolete and out of scope**. Competency was rebuilt in Claude Code (#8/#9), so do **not** migrate the Make version. `EcommercePage` and `CouponManagementPage` here are likewise early versions; the dedicated E-commerce repo (#7) supersedes them (pending your confirmation, see Risk R-05). `AICreateCoursePage` (2,685 lines) **has diverged** from #4's version (1,998 lines). Each has features the other lacks (see Risk R-04). |

### 3.2 Survey Admin (`admin.zip`)

| Item | Finding |
|---|---|
| Stack | Identical `package.json` to #1 (React 18.3.1, Vite 6.4.6, RR 7.13.0, pnpm) |
| Routes | `/` → `/admin/surveys`; `/admin/surveys` (list), `/admin/surveys/create`, `/admin/surveys/edit/:id`, `/admin/surveys/:id` (details/analytics); `*` → `/admin/surveys` |
| Layout | `RootLayout`: its own sidebar with a **text logo "Axle Studio"** and **placeholder grey icon blocks** (no real navigation), plus a header hard-coded to "John Doe / Manager" |
| Pages (live) | SurveyManagementPage (600 lines: list/templates, status filter, search, pagination 5/page, duplicate, delete); SurveyBuilderPage (1,451 lines: 2-step settings → questions, 7 question types, templates, audience by individual/cohort/department/designation, exclusions, schedule, reminders, anonymous, save-as-template, validation); SurveyDetailsPage (485 lines: analysis/responses tabs, CSV export) |
| Data model | `Survey {id, title, status: draft\|scheduled\|active\|closed, targetAudience, totalQuestions, totalResponses, targetResponses, startDate, endDate, reminderDays, isTemplate…}`; `QuestionType = mcq-single\|mcq-multiple\|dropdown\|rating\|open-ended\|date\|time` |
| Persistence | None. State is in-memory `useState` only. |
| Dead code | The whole template (Dashboard, CreateCourse, TrainingRequest*, TakeSurvey, MySurveys…) ships but is not routed. `AdminSidebar` returns `null`. `ViewSwitcher` is unused. `Sidebar` links to `/training-requests`, which has no route. |

### 3.3 Survey User (`SURVEY.zip`)

| Item | Finding |
|---|---|
| Stack | Identical to #1 |
| Routes | `/` → `/surveys`; `surveys` (My Surveys), `surveys/:id/take`, `surveys/:id/response`; `admin/*` and `*` → `/surveys`; `errorElement: ErrorPage` |
| Layout | `AppLayout`: **56 px top header** with an "A" logo tile ("Axle Studio") and a **56 px icon-only rail** with 2 non-functional buttons. This is a different shell from #1 and #2. |
| Pages (live) | MySurveysPage (status filter yet_to_start/pending/completed/expired, search, urgency, EmptyState); TakeSurveyPage (all 7 question types, required validation, save draft, clear, submit); SurveyResponsePage (read-only submitted answers) |
| Data model | `UserSurvey {status: yet_to_start\|pending\|completed\|expired, dueDate, assignedDate, completedDate, isUrgent…}`. It shares `Question`/`QuestionType` with the admin builder, and the IDs line up (id 1 = "Training Need Analysis - Q2 2026" in both). |
| Extras | `EmptyState`, `ErrorPage` and `SurveyHeader` (progress bar) are the only components unique to this module. |
| Dead code | Older copies of the admin survey pages (wired to `AdminSidebar`) are present but not routed. |

### 3.4 Content Authoring / AI SCORM Generation (`Content-creation`)

| Item | Finding |
|---|---|
| Location | Nested at `Downloads/Content Authoring tool/Ai Scorm Generation/` (unusual path; the repo root holds nothing else) |
| Stack | React **^18.3.1**, Vite **6.3.5**, RR **^7.18.3**, Tailwind 4.1.12, TS ^5.9; `jszip` |
| Package manager | **npm** (`package-lock.json`), with a leftover `pnpm-workspace.yaml` |
| Tooling | **Storybook 10** + `addon-a11y` + `addon-docs`; **Playwright** (5 specs: outline, presentation, setup, translated-preview, translation); scripted design review (`design-review/`) |
| Routes | `/` → Layout: `dashboard`, `courses`, `ai-create-course`, `courses/:courseId/translations` |
| Layout | `Layout` built from **`saas/AppSidebar` + `saas/AppHeader`** |
| Design system | `components/saas/` (25 components + stories + `tokens.ts`), `stories/tokens.ts` (brand scales), CLAUDE.md with **WCAG 2.2 AA rules, contrast table, typography, spacing and radius scales** |
| Font | **Nunito Sans** (index.html + globals.css) |
| Mock data | `CourseContext` → `localStorage['authoring-courses-v1']`; `courseContent.ts`; `translation/model.ts` (5 languages, approvals, SCORM ZIP build) |
| Domain rules (documented) | First publish consumes a licence; republish is free; download only when published; translations need approval before export |

### 3.5 AI Credit Management (`ai-credit-management`)

| Item | Finding |
|---|---|
| Stack | React **^19.2.8**, Vite **^8.3.0**, RR **^8.4.0**, Tailwind ^4.3.3, TS ~6.0.2, motion ^14; oxlint; Storybook 10 |
| Package manager | npm |
| Routes | `/` → Layout: `dashboard`, `courses`, `ai-create-course`, `courses/:courseId/translations`; **`/ai-credits`** → `AICreditLayout` with `RoleProvider`: index (TenantCredit), `plans`, `monitoring` |
| Roles | `RoleContext`: `site-admin \| credit-manager \| org-admin` (**kebab-case**, unlike `site_admin` in AuthContext) with a header role switcher |
| Data | `creditTypes.ts` (Plan, TenantCredit, CreditStatus active/low/critical/exhausted/negative, thresholds, rollover) |
| Notes | Carries all of #4's content-authoring code. It has two app entries (`src/App.tsx` legacy and `src/app/App.tsx`); `main.tsx` uses `app/routes`. Global font in `index.css` is **Inter**, while the app CSS uses Nunito Sans. |

### 3.6 AI Coach (`Ai-coach`)

| Item | Finding |
|---|---|
| Stack | Same as #5 (React 19, Vite 8, RR 8, TS 6); Node test runner; Playwright (3 specs) |
| Structure | Active code is small: `src/coach/` (App, Chat, Report, SourceForm, SourcePreview, model.ts, coach.css: **430 lines**). It reuses `saas/` (21 imports). |
| Roles | `Role = 'Admin' \| 'Learner'` in the model; UI previews Org Admin, Course Creator, Tenant Admin and Learner |
| Data | `localStorage['axle-ai-coach-v1']` |
| Docs | `FRD-v3-Audit.md` (lists release-blocking gaps: simulated access, no AI service, local-only data) |
| Routing | **No route table.** It is a single-screen app with internal state, so it needs a route wrapper to sit in the unified app. |

### 3.7 E-Commerce (`E-commerce`)

| Item | Finding |
|---|---|
| Stack | React **18.3.1**, Vite **6.4.6**, RR **7.13.0**, Tailwind 4.1.12, TS ^5.7; **lean dependencies** (5 Radix packages, no MUI) |
| Package manager | npm |
| Structure | **Cleanest of all modules**: `domain/` (types, seed, `calc.ts` FRD formulas, `store.tsx` with `localStorage['axle-ecommerce-v1']`), `components/saas/` (re-themed copy), `components/shared/` (Layout, FilterBar, StatusPill, InvoiceModal, Segmented), `pages/admin/*`, `pages/learner/*`; `scripts/check-calc.ts` |
| Routes | `admin/pricing`, `admin/coupons`, `admin/orders`, `admin/orders/:orderId`, `admin/gst`, `admin/settings`, `on-hold/:feature`, `learn/courses`, `learn/cart`, `learn/checkout`, `learn/payment/:orderId`, `learn/orders`, `learn/orders/:orderId` |
| Roles | `Role = 'admin' \| 'learner'` with a "View as" switch |
| Theme | **Orange gradient primary** `#F16C35 → #F6A117` with dark text; `#C2410C` for orange text and focus |

### 3.8 Competency Management (`Compentecy-review`, latest)

| Item | Finding |
|---|---|
| Stack | React 18.3.1, Vite ^6.4.3, RR ^7.18.4, Tailwind 4.1.12, **TS ^7.0.2**; MUI 7.3.5 in dependencies; `exceljs`; Playwright |
| Package manager | npm (plus a leftover `pnpm-workspace.yaml`) |
| Routes | `/` → Layout: `competency-management/*` (one route, with **internal state-driven navigation** for admin, manager and learner views) and `profile` |
| Size | `src/app/competency/` ≈ 19.7k lines, including **8,609 lines of global CSS** (`competency.css` 4,368; `design-system.css` 2,249; `platform-theme.css` 1,992) using `.cm-*` classes |
| Theme | Primary `#2D74FA`, action `#2463D6`; Nunito Sans; **larger type scale** (body 15–16 px, minimum 14 px) |
| Data | `model.ts`, `workflowModel.ts`, `managerModel.ts`; `localStorage['axle-competency-v1']`; tested with 1,005 employees |
| vs `competency` (#9) | Adds `AdminProofs`, `Disclosure`, `BulkUploadParts` and changes ~20 files. #9 keeps screenshot scripts and artefacts. **#8 is owned by `mta82645ta-maker`, a different account** (see Risk R-10). |

### 3.9 Axle Studio (`axle-studio`)
JSX, React 19, Vite 8, `react-router-dom` 7, Tailwind 4. Survey Management, Create Survey and Survey Detail (`/admin/surveys…`) with `data/surveys.js`. **Superseded by Survey Admin (#2).** Keep it as a historical reference only.

### 3.10 Novac Learning website (`Lms-website`)
JSX, React 19, Vite 8, `motion` only. It is a public B2B/B2C landing site with its own router, Geist/Inter fonts and a separate brand ("Novac Learning"). **Not part of the authenticated LMS shell.** It could become a separate deploy, or later the "Pre-login Homepage" that is on hold in E-commerce.

---

## 4. Technical comparison matrix

| Module | React | Vite | Router | TS | Tailwind | PM | Storybook | Tests | MUI dep | Font |
|---|---|---|---|---|---|---|---|---|---|---|
| Revamp LMS | 18.3.1 | 6.4.6 | RR 7.13 | 5.7 | 4.1.12 | pnpm | – | – | yes, unused | system |
| Survey Admin | 18.3.1 | 6.4.6 | RR 7.13 | 5.7 | 4.1.12 | pnpm | – | – | yes, unused | system |
| Survey User | 18.3.1 | 6.4.6 | RR 7.13 | 5.7 | 4.1.12 | pnpm | – | – | yes, unused | system |
| Content Authoring | 18.3 | 6.3.5 | RR 7.18 | 5.9 | 4.1.12 | npm | 10 | Playwright ×5 | yes | Nunito Sans |
| AI Credit Mgmt | **19.2** | **8.3** | **RR 8.4** | **6.0** | 4.3.3 | npm | 10 | – | no | Nunito / Inter |
| AI Coach | **19.2** | **8.3** | **RR 8.4** | **6.0** | 4.3.3 | npm | 10 | node + PW ×3 | no | Nunito Sans |
| E-Commerce | 18.3.1 | 6.4.6 | RR 7.13 | 5.7 | 4.1.12 | npm | – | calc script | no | Nunito Sans |
| Competency | 18.3.1 | 6.4.3 | RR 7.18 | **7.0** | 4.1.12 | npm | – | Playwright ×3 | yes | Nunito Sans |
| axle-studio | 19.2 | 8.0 | RRD 7.15 | JSX | 4.3 | npm | – | – | no | system |
| Lms-website | 19.3 | 8.4 | own | JSX | – | npm | – | – | no | Geist/Inter |

There are two stack families: **A, React 18 / Vite 6 / RR 7** (#1–#4, #7, #8) and **B, React 19 / Vite 8 / RR 8** (#5, #6).

---

## 5. Things I could not verify
- **Builds were not run** (no dependencies installed, by instruction). Compatibility statements come from version numbers and source reading, not from compiling.
- Runtime visuals were not screenshotted; design findings come from code (class names, tokens, CSS).
- I cannot tell from the code which `AICreateCoursePage` (Revamp zip vs Content-creation) holds the intended latest behaviour. **This needs your confirmation.**
- I cannot tell whether `Compentecy-review` (other account) or `competency` (your account) is canonical. Evidence points to `Compentecy-review` as newer.
