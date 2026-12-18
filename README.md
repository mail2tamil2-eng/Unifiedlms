# Axle KORP LMS (Unified LMS)

One enterprise LMS built from independently developed React modules. Project rules: [`AGENTS.md`](AGENTS.md).
Audit, plan and decisions: [`docs/`](docs/), starting with [`docs/DECISIONS.md`](docs/DECISIONS.md) and
[`docs/MIGRATION_PLAN.md`](docs/MIGRATION_PLAN.md).

**Status:** Phase 2 (design system) done. No modules migrated yet.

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
npm test                 # unit tests (node:test)
npm run test:e2e         # Playwright smoke tests (starts its own dev server on :5199)
npm run test:a11y        # builds Storybook, then axe (WCAG 2.2 AA) on every story
```

## Structure
```
src/
  app/              router assembly, error pages, temporary scaffold home
  platform/         module contract, roles (mock), later auth/tenancy/storage
  modules/          one folder per migrated module; registered in modules/index.ts
  design-system/    tokens/ (CSS @theme + TS mirror), components/, foundations/; import from '@/design-system'
  shell/            AppShell: sidebar, header, tabs (Phase 3)
  styles/           global CSS (Tailwind 4, font)
  docs/             Storybook docs pages
tests/              Playwright specs (tests/a11y: Storybook axe run)
```

### Adding a module
Each module exports a `ModuleContract` (`src/platform/module-contract.ts`) with an id, a URL `basePath`
it owns, allowed roles, routes and nav items, and is added to `src/modules/index.ts`. Startup validation
rejects duplicate ids and overlapping base paths. Modules never import each other.

### Design tokens
Colours, shadows and the font are Tailwind 4 theme tokens in `src/design-system/tokens/tokens.css`, so they are
used as utilities: `bg-primary`, `text-fg-muted`, `border-border-field`, `shadow-focus`. Don't hard-code hex
values in components. `tokens.ts` mirrors the CSS for charts and tests; `npm test` fails if the two drift or an
approved text/background pair drops below WCAG AA. See the Foundations pages in Storybook.
