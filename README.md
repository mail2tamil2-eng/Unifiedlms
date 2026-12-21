# Axle KORP LMS (Unified LMS)

One enterprise LMS built from independently developed React modules. Project rules: [`AGENTS.md`](AGENTS.md).
Audit, plan and decisions: [`docs/`](docs/), starting with [`docs/DECISIONS.md`](docs/DECISIONS.md) and
[`docs/MIGRATION_PLAN.md`](docs/MIGRATION_PLAN.md).

**Status:** Phase 11 done (**Competency**). Phase 10 added the LMS hub remainder (AI Course and Quiz Generators, PPT/PDF to SCORM, License Info, and **Profile** at `/profile` for every role from the user menu). Phase 9 added Surveys. Phase 8 added the role dashboards (Home for Site Admin, Org Admin, Trainer,
Reporting Manager and Learner at `/dashboard`). Migrated modules: **Competency** (`/admin/competency` for Org Admin: framework, settings, role mapping, user levels, role progression, reports; `/team/competency` for Reporting Manager; `/competency` for Learner: My Skills and Skill Progress Report),
**Surveys** (`/admin/surveys` for Org Admin: list, templates, builder and details; `/surveys` for Learner: My Surveys, take and response),
**E-Commerce** (`/admin/commerce` for Org Admin, `/store` for Learner),
**AI Coach** (`/ai-coach/sources` and `/ai-coach/conversations` for Org Admin and Course Creator, `/ai-coach/courses` for Learner),
**AI Credits** (`/ai-credits` for Site Admin, Credit Manager and Org Admin; `/ai-credits/plans` and `/ai-credits/monitoring` for Site Admin) and
**Content Authoring** (`/authoring` for Course Creator: dashboard, My Courses, the AI Create Course editor, PPT/PDF to SCORM, AI Course and Quiz Generators and translations).

Demo sign-in: `creator@acme.com` / `creator123` (Course Creator) or `admin@lms.com` / `admin123` (Site Admin).
The user menu has a **Demo: view as role** control for previewing other roles; use it to open E-Commerce
as **Org Admin** or **Learner**, or the AI Coach learner view as **Learner**. Sign in as Site Admin and view as **Credit Manager** or
**Org Admin** to see their AI Credits views.

## Stack
React 19 · React Router 8 (data router) · Vite 8 · TypeScript 6 (strict) · Tailwind CSS 4 · Storybook 10 + a11y ·
Playwright · oxlint · npm. Font: Nunito Sans (`@fontsource`).

## Commands
```bash
npm install
npm run dev              # http://localhost:5173
npm run build            # type-check + production build
npm run typecheck
npm run lint
npm run storybook        # http://localhost:6006
npm run build-storybook
npm test                 # unit tests (node:test), including the E-Commerce FRD maths and AI Coach model checks
npm run check:calc       # E-Commerce pricing / coupon / GST maths only
npm run test:e2e         # Playwright: sign-in, guards, shell, page a11y (own dev server on :5199)
npm run test:a11y        # builds Storybook, then axe (WCAG 2.2 AA) on every story
```

## Structure
```
src/
  app/              router assembly, error pages
  platform/         module contract, roles, mock session (auth/), storage helpers
  modules/          one folder per migrated module; registered in modules/index.ts
  design-system/    tokens/ (CSS @theme + TS mirror), components/, foundations/; import from '@/design-system'
  shell/            AppShell (sidebar, header, user menu, demo role banner), LoginPage, HomePage, PageTabs
  styles/           global CSS (Tailwind 4, font)
  docs/             Storybook docs pages
tests/              Playwright specs (tests/a11y: Storybook axe run)
```

### Adding a module
Each module exports a `ModuleContract` (`src/platform/module-contract.ts`) with an id, a URL `basePath`
it owns, allowed roles, routes and nav items, and is added to `src/modules/index.ts`. Startup validation
rejects duplicate ids and overlapping base paths. Modules never import each other.

The shell guards each module's routes with its `roles` (signed out → `/login`, wrong role → `/`), builds the
sidebar from `nav` (filtered by role, grouped by `group`), and gives pages `useSession()` for the user, role and
tenant. Optional: `Provider` (state shared across the shell), `useNavBadges`, `HeaderAction`, nav `tag`
(see `src/modules/ecommerce/index.tsx`). Keep a module's existing storage keys; name new ones with `moduleKey(moduleId, name)`.
A route can set `handle: { workspace: true }` (type `ShellRouteHandle` in `src/shell/AppShell.tsx`) for a
full-screen editor: the sidebar starts collapsed and the page fills the content area without padding (D-21;
see `src/modules/authoring/index.tsx`).

### Design tokens
Colours, shadows and the font are Tailwind 4 theme tokens in `src/design-system/tokens/tokens.css`, so they are
used as utilities: `bg-primary`, `text-fg-muted`, `border-border-field`, `shadow-focus`. Don't hard-code hex
values in components. `tokens.ts` mirrors the CSS for charts and tests; `npm test` fails if the two drift or an
approved text/background pair drops below WCAG AA. See the Foundations pages in Storybook.
