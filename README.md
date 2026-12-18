# Axle KORP LMS (Unified LMS)

One enterprise LMS built from independently developed React modules. Project rules: [`AGENTS.md`](AGENTS.md).
Audit, plan and decisions: [`docs/`](docs/), starting with [`docs/DECISIONS.md`](docs/DECISIONS.md) and
[`docs/MIGRATION_PLAN.md`](docs/MIGRATION_PLAN.md).

**Status:** Phase 1 (scaffold). No modules migrated yet.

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
npm run test:e2e         # Playwright (starts its own dev server on :5199)
```

## Structure
```
src/
  app/              router assembly, error pages, temporary scaffold home
  platform/         module contract, roles (mock), later auth/tenancy/storage
  modules/          one folder per migrated module; registered in modules/index.ts
  design-system/    tokens + shared components (Phase 2)
  shell/            AppShell: sidebar, header, tabs (Phase 3)
  styles/           global CSS (Tailwind 4, font)
  docs/             Storybook docs pages
tests/              Playwright specs
```

### Adding a module
Each module exports a `ModuleContract` (`src/platform/module-contract.ts`) with an id, a URL `basePath`
it owns, allowed roles, routes and nav items, and is added to `src/modules/index.ts`. Startup validation
rejects duplicate ids and overlapping base paths. Modules never import each other.
