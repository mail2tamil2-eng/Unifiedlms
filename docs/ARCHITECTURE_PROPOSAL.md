# Architecture Proposal — Unified LMS

**Status:** PROPOSAL, awaiting approval. Nothing in this document has been implemented.
**Date:** 2026-12-17

---

## 1. Constraints taken from the audit
- 8 modules share one ancestor and mostly one stack (React + Vite + Tailwind 4 + Radix + React Router data router).
- No backend exists anywhere. All data is mock plus `localStorage`. **No APIs will be invented** (AGENTS.md rule 4).
- A shared component library (`saas/`) already exists in 4 repos.
- Modules are not deployed or released independently in any meaningful way; they are prototypes of one product.
- Each module has internal role previews that today stand in for authentication.
- Source repos must stay untouched (AGENTS.md rules 1–2). Migration copies code **into** Unifiedlms.

## 2. Options evaluated

### A. New React application (single package, modular folders)
One Vite app in `Unifiedlms`, with `src/design-system`, `src/shell` and `src/modules/<module>`.

| Pros | Cons |
|---|---|
| One build, one router, one dependency tree, so conflicts are resolved once | Module boundaries are enforced by convention and lint rules, not packages |
| Fastest to set up and review in small phases | Storybook and tests for all modules live in one place, so it gets big |
| Starts clean: none of the ~17 dead pages per Make copy come along | |
| Matches "no unnecessary dependencies" | |

### B. Use an existing repository as the foundation
Best candidate: **ai-credit-management** (newest toolchain, saas library, Storybook, carries the content-authoring module).

| Pros | Cons |
|---|---|
| Working toolchain (React 19, Vite 8, RR 8, Storybook 10) on day one | Brings two app entries, ~150 unused `imports/` assets, the obsolete Competency/E-commerce/Coupon pages, and content-authoring code mixed with the credit module |
| Content authoring and credits arrive "for free" | Would turn a source repo into the master, which conflicts with "never modify source repositories" unless forked, and blurs history |
| | Its root route and role model are credit-specific |

### C. Monorepo with shared packages (pnpm workspaces + Turborepo)
`apps/lms`, `packages/tokens`, `packages/ui`, `packages/<module>`.

| Pros | Cons |
|---|---|
| Hard boundaries; packages can be versioned | Heavy for a prototype-stage product with no backend and one deploy target |
| Design system usable by other products | Build orchestration, package exports and TS project references add setup and review cost |
| | Every module change touches 2+ packages; slower iteration for a design-led team |

### D. Modular React application (A + enforced module contracts)
Same as A, plus each module exposes a small **contract** (`routes`, `nav`, `permissions`, `seed`) consumed by the shell, and lint rules (import boundaries) stop modules importing each other.

| Pros | Cons |
|---|---|
| All A benefits plus clear ownership per module | Slightly more upfront structure than A |
| Easy to extract `design-system` into a package later (path to C) | |
| Module can be switched on or off by config (useful for phased migration) | |

## 3. Recommendation: **D, a modular React application in the new `Unifiedlms` repository**

The master repository is **Unifiedlms** (new). Existing repos are *sources* only:
- **Toolchain baseline** taken from `ai-credit-management` / `Ai-coach` (already on the newest stack, with Storybook 10 + a11y and oxlint).
- **Design-system code** taken from Content-creation `components/saas/` + `stories/tokens.ts` + its CLAUDE.md rules, re-tokenised to CSS variables and the FIG visual direction.
- **Module architecture template** taken from E-commerce (`domain/` types, seed, calc and store; `pages/admin`, `pages/learner`).

### 3.1 Proposed structure
```
Unifiedlms/
  docs/                         # audit, ADRs, migration notes
  src/
    main.tsx  app/              # providers, router assembly from module contracts
    design-system/
      tokens/                   # CSS variables (primitive → semantic), Tailwind @theme mapping
      components/               # from saas/ (Button, FormField, DataTable, Modal, AppSidebar…)
      primitives/               # only the shadcn ui/* actually used, re-themed to tokens
    shell/                      # AppShell (FIG rail + header + tabs), RoleSwitcher (demo), ErrorPage
    platform/
      auth/                     # mock session + unified Role model (no backend)
      tenancy/                  # tenant context
      storage/                  # namespaced localStorage helper (keeps existing keys)
    modules/
      dashboards/               # NEW: FIG role dashboards (admin, trainer, manager, learner)
      content-authoring/        # CA: courses, AI create, editor, translations, SCORM export
      lms-core/                 # LMS hub pages not covered elsewhere (resume, AI quiz, AI course, profile, site admin)
      surveys/                  # SVA admin + SVU learner, shared Question model
      ecommerce/                # EC
      competency/               # CM (CSS scoped, see risk R-06)
      ai-credits/               # CR
      ai-coach/                 # CO
      <module>/index.ts         # contract: { id, routes, nav, roles, seed }
  .storybook/  tests/ (Playwright per module)
```

### 3.2 Target stack (to approve)
| Concern | Proposal | Rationale |
|---|---|---|
| React | **19.x** | 2 modules already run 19; no React-19-removed APIs found in the 6 React 18 modules (no `defaultProps`, `ReactDOM.render`, `findDOMNode`, string refs) |
| Build | **Vite** (single version, latest used: 8.x) | all modules are Vite |
| Router | **React Router data router** (`createBrowserRouter`), latest major used (8.x) | only `createBrowserRouter`, `Navigate`, `Outlet`, `Link`, `useNavigate`, `useLocation`, `useParams`, `useSearchParams`, `useOutletContext` are used, and all are stable across 7→8 |
| Styling | **Tailwind CSS 4** + CSS-variable tokens | used everywhere except CM |
| Components | Radix primitives through design-system wrappers | already in saas |
| State | React Context per module + `platform/storage` | matches every module; **no new state library** |
| Language | TypeScript strict | all but axle-studio and Lms-website |
| Package manager | **pnpm** (or npm; pick one) | zips use pnpm; GitHub repos use npm |
| Quality | Storybook 10 + addon-a11y, Playwright, oxlint, `tsc` | already in CA/CR/CO/CM |
| **Removed** | `@mui/*`, `@emotion/*` (0 imports in app code), `react-slick`, `react-responsive-masonry`, `react-popper`, `@popperjs/core`, `next-themes` unless a migrated file proves usage | "No unnecessary dependencies" |

Version choices are a **major architecture decision** (AGENTS.md rule 8). If you prefer lower risk, the alternative is React 18.3 + Vite 6 + RR 7.13, the majority stack, with CR and CO downgraded.

### 3.3 Routing contract (resolves the conflicts in TECHNICAL_RISK_REGISTER R-03)
```
/login
/                               → role home (dashboards)
/dashboard                      → FIG role dashboard (tabs: Dashboard | Report | My Courses)
/authoring/courses, /authoring/courses/new, /authoring/courses/:id/translations   (CA)
/surveys, /surveys/:id/take, /surveys/:id/response                                 (SVU, learner)
/admin/surveys, /admin/surveys/new, /admin/surveys/:id, /admin/surveys/:id/edit    (SVA)
/store/courses, /store/cart, /store/checkout, /store/orders/:id                    (EC learner)
/admin/commerce/pricing | coupons | orders | gst | settings                        (EC admin)
/competency/*                                                                      (CM)
/admin/ai-credits, /admin/ai-credits/plans, /admin/ai-credits/monitoring           (CR)
/ai-coach/*                                                                        (CO)
/admin/site                                                                        (LMS SiteAdmin)
/profile
```
Each module keeps its **internal** paths under its prefix, so links inside a module change by prefix only.

### 3.4 Unified role model (proposal, mock only)
`site_admin · tenant_admin (Org Admin) · credit_manager · course_creator · trainer · reporting_manager · learner`. Each existing module's role preview maps onto this set (mapping table in MIGRATION_PLAN.md §4). Role switching stays a **demo control**, clearly labelled, not a security boundary.

## 4. What this proposal does not do
- No backend, API client, or auth provider is designed. Mock data stays mock.
- No visual redesign beyond adopting the approved tokens and shell. Module workflows are preserved as-is.
- No source repository is modified.
