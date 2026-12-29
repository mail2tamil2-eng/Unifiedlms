# Axle KORP LMS (Unified LMS)

One enterprise LMS built from independently developed React modules. Project rules: [`AGENTS.md`](AGENTS.md).
Audit, plan and decisions: [`docs/`](docs/), starting with [`docs/DECISIONS.md`](docs/DECISIONS.md) and
[`docs/MIGRATION_PLAN.md`](docs/MIGRATION_PLAN.md).

**Status:** all 12 planned phases are done. Phase 12 consolidated the app: every module's pages load on first visit (startup JavaScript 1,018 kB → 639 kB), shared helpers replace copies, clearer sidebar labels, and the Course Creator's and Credit Manager's Home is now their module (D-31). Phase 11 added **Competency**. Phase 10 added the LMS hub remainder (AI Course and Quiz Generators, PPT/PDF to SCORM, License Info, and **Profile** at `/profile` for every role from the user menu). Phase 9 added Surveys. Phase 8 added the role dashboards (Home for Site Admin, Org Admin, Trainer,
Reporting Manager and Learner at `/dashboard`). Migrated modules: **Competency** (`/admin/competency` for Org Admin: framework, settings, role mapping, user levels, role progression, reports; `/team/competency` for Reporting Manager; `/competency` for Learner: My Skills and Skill Progress Report),
**Surveys** (`/admin/surveys` for Org Admin: list, templates, builder and details; `/surveys` for Learner: My Surveys, take and response),
**E-Commerce** (`/admin/commerce` for Org Admin, `/store` for Learner),
**AI Coach** (`/ai-coach/sources` and `/ai-coach/conversations` for Org Admin and Course Creator, `/ai-coach/courses` for Learner),
**AI Credits** (`/ai-credits` for Site Admin, Credit Manager and Org Admin; `/ai-credits/plans` and `/ai-credits/monitoring` for Site Admin) and
**Content Authoring** (`/authoring` for Course Creator: dashboard, My Courses, the AI Create Course editor, PPT/PDF to SCORM, AI Course and Quiz Generators and translations).

The app opens signed in as a demo **Org Admin** (Org Administrator, Acme Corporation); there is no sign-in page
(D-32). The user menu's **Demo: view as role** control switches to any other role (Site Admin, Course Creator,
Credit Manager, Trainer, Reporting Manager, Learner).

To bring back the sign-in page and Sign out, run or build with `VITE_SIGN_IN=1` (e.g. `VITE_SIGN_IN=1 npm run dev`).
Demo sign-in then: `creator@acme.com` / `creator123` (Course Creator) or `admin@lms.com` / `admin123` (Site Admin).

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
npm run test:e2e         # Playwright: shell, guards, modules, page a11y (dev server on :5199); sign-in on (VITE_SIGN_IN=1) on :5198
npm run test:a11y        # builds Storybook, then axe (WCAG 2.2 AA) on every story
```

## Structure
```
src/
  app/              router assembly, error pages
  platform/         module contract, roles, mock session (auth/), storage and download helpers, SuspenseOutlet, PageTabs
  modules/          one folder per migrated module; registered in modules/index.ts
  design-system/    tokens/ (CSS @theme + TS mirror), components/, foundations/; import from '@/design-system'
  shell/            AppShell (sidebar, header, user menu, demo role banner), LoginPage, HomePage, ProfilePage
  styles/           global CSS (Tailwind 4, font)
  docs/             Storybook docs pages
tests/              Playwright specs (tests/a11y: Storybook axe run)
```

### Adding a module
Each module exports a `ModuleContract` (`src/platform/module-contract.ts`) with an id, a URL `basePath`
it owns, allowed roles, routes and nav items, and is added to `src/modules/index.ts`. Startup validation
rejects duplicate ids and overlapping base paths. Modules never import each other or the shell: they use
`@/design-system` and `@/platform` only.

Load pages with `React.lazy` and put `SuspenseOutlet` (`src/platform/SuspenseOutlet.tsx`) at the top of the
module's routes, so the module ships as its own bundles and shows the shared loading message (Phase 12).
Notifications go through the design system's `notify`; CSV and file downloads through `src/platform/download.ts`.

The shell guards each module's routes with its `roles` (signed out → `/login`, wrong role → `/`), builds the
sidebar from `nav` (filtered by role, grouped by `group`), and gives pages `useSession()` for the user, role and
tenant. Optional: `Provider` (state shared across the shell), `useNavBadges`, `HeaderAction`, `homeFor` (roles whose
Home is the module: the sidebar's Home opens it and `/` redirects there; at most one module per role), nav `tag`
(see `src/modules/ecommerce/index.tsx`). Keep a module's existing storage keys; name new ones with `moduleKey(moduleId, name)`.
A route can set `handle: { workspace: true }` (type `ShellRouteHandle` in `src/platform/module-contract.ts`) for a
full-screen editor: the sidebar starts collapsed and the page fills the content area without padding (D-21;
see `src/modules/authoring/index.tsx`).

## Dependencies (approved list)
Runtime dependencies are kept to this list (Phase 12, D-31; rule: ARCHITECTURE_PROPOSAL §3.2, "No unnecessary
dependencies"). Adding one needs a decision in `docs/DECISIONS.md`. Versions are pinned exactly in `package.json`.

| Package | Used for |
|---|---|
| `react`, `react-dom` | UI runtime (React 19) |
| `react-router` | data router, route guards, links |
| `@fontsource/nunito-sans` | the app font (D-04) |
| `@radix-ui/react-dialog`, `-dropdown-menu`, `-tabs`, `-tooltip`, `-accordion` | primitives behind the design system's Modal/ConfirmDialog, DropdownMenu, Tabs, Tooltip and Accordion (Competency's dialog wrapper also uses the dialog primitive) |
| `clsx`, `tailwind-merge` | the design system's `cn()` class helper |
| `lucide-react` | icons |
| `sonner` | toasts, only through the design system's `AppToaster` and `notify` |
| `motion` | Content Authoring and Profile animations (from their sources) |
| `jszip` | SCORM packages (Content Authoring) and DOCX reading (AI Coach) |
| `exceljs` | Competency's XLSX export, loaded only when exporting (D-30) |

Dev dependencies are the toolchain only: Vite, TypeScript, Tailwind, Storybook (+ a11y and docs addons),
Playwright, axe-core, oxlint and type packages.

### Design tokens
Colours, shadows and the font are Tailwind 4 theme tokens in `src/design-system/tokens/tokens.css`, so they are
used as utilities: `bg-primary`, `text-fg-muted`, `border-border-field`, `shadow-focus`. Don't hard-code hex
values in components. `tokens.ts` mirrors the CSS for charts and tests; `npm test` fails if the two drift or an
approved text/background pair drops below WCAG AA. See the Foundations pages in Storybook.
