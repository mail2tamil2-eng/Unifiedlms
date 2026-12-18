# Decision Log — Unified LMS

Decisions approved by the Product Designer after Task 001. Each entry records what was decided, where it came from, and what it changes.

| ID | Date | Decision | Source | Consequence |
|---|---|---|---|---|
| D-01 | 2026-12-18 | **Architecture: modular single React app** in this repository (option D in ARCHITECTURE_PROPOSAL.md). Source repos stay read-only. | User approval of the Task 001 proposal | Phase 1 scaffold may start |
| D-02 | 2026-12-18 | **React 19** target stack, using the ai-credit-management baseline: React 19.3, React Router 8.4 (data router), Vite 8.3, TypeScript 6.0, Tailwind CSS 4.3, Storybook 10.6, oxlint | User: "React 19" | The 6 React 18 modules are upgraded as they are migrated (no removed React APIs found; see R-01, R-02) |
| D-03 | 2026-12-18 | **Primary colour blue, orange as brand accent only** | User: "ok" to the recommendation | E-commerce's orange-gradient theme and the LMS orange nav state are re-themed during migration. Exact blue (`#1565F0` from the SaaS library vs `#155DFC` from Figma) is set in Phase 2 tokens; resolved by D-12. |
| D-04 | 2026-12-18 | **Typography and density: the standard SaaS scale** (Content-creation `saas/` rules): Nunito Sans; body/controls 13 px, labels 13 px/600, card titles 14 px/700, page title 20 px/700, hero 36 px/700; minimum 12 px (11 px only for uppercase micro-labels) | User: "do the standard SaaS size" | Competency's larger 15–16 px scale is converted to the SaaS scale when that module is migrated |
| D-05 | 2026-12-18 | **Product name: Axle KORP** | User | Shell uses the Axle KORP logo (`AXLE-Korp-LOGO__2_.jpg`, `alt="Axle KORP"`). "Axle Studio" text logos in the survey modules are replaced. |
| D-06 | 2026-12-18 | **Canonical Competency source: `mail2tamil2-eng/competency`** (not `mta82645ta-maker/Compentecy-review`) | User | Features only in `Compentecy-review` are **not** in scope unless requested: `AdminProofs`, `Disclosure`, `BulkUploadParts` (split bulk upload) and "Download Sample CSV" on every bulk upload. Resolves R-10. |
| D-07 | 2026-12-18 | **Competency page inside the Revamp LMS Figma Make project is obsolete** | User | `CompetencyManagementPage.tsx` from code.zip, Content-creation and ai-credit-management is not migrated |
| D-08 | 2026-12-18 | **AI Course Generator design reference:** Figma `AI-Course-Generator`, page "Development Final" (frames "1" Course Details and "2" generated outline) | User link | Code counterpart is `AICoursePage.tsx` (`/ai-course-generator`), which is **byte-identical** in code.zip, Content-creation and ai-credit-management, so there is no code conflict. Design differences to apply at migration: "Topics Wise Quiz" / "Final Quiz" toggles, "Create New Topic with AI", publish/download success flow. |
| D-09 | 2026-12-18 | **Package manager: npm** (proposed by Claude, reversible) | All GitHub sources and their Vercel configs use npm with `package-lock.json` | Resolves R-19 unless you prefer pnpm |
| D-10 | 2026-12-18 | **Playwright pinned to 1.63.0** (proposed by Claude) | Matches the browser preinstalled in the cloud environment | Can be raised later together with the browser |
| D-11 | 2026-12-18 | **Sidebar: white SaaS sidebar** (`saas/AppSidebar`: 220 px expanded, 64 px collapsed (corrected 2026-12-18 to match the component; the earlier 256/80 figure was my error), grouped labelled nav, badges, tooltips when collapsed, `aria-current`) | User answer to Q-01 | The Figma New Dashboard navy icon rail is not used. Its role dashboards keep their page content and tabs but sit inside the white sidebar shell. Resolves Q-01. |
| D-12 | 2026-12-18 | **Primary blue `#1565F0`** (the SaaS library value, contrast-checked: white text 5.06:1) | User: "Start Phase 2" after the `#1565F0` proposal | Figma New Dashboard `#155DFC` is not used. Resolves Q-02. |
| D-13 | 2026-12-18 | **Design tokens (Phase 2, proposed by Claude):** semantic Tailwind 4 `@theme` tokens in `src/design-system/tokens/tokens.css` (`primary`, `accent`, `fg-*`, `surface-*`, `border*`, `danger`/`warning`/`success`, shadows), mirrored in `tokens.ts` and kept in step by a unit test | Live SaaS-library palette | The 25 ported components use tokens instead of hard-coded hex (218 values replaced; rendering unchanged). **Why the navy scale is not the primary:** Content-creation's brand notes describe a navy `#154880` primary and 16 px body as a *target*, but its live components use `#1565F0` and 13 px, and D-03/D-04 follow the live system. The navy and orange scales are kept as `brand-navy-*` / `brand-orange-*` tokens for logo, illustration and marketing use. |
| D-14 | 2026-12-18 | **Sidebar active item is blue**: `primary-soft` row, `primary` icon tile with white icon, `primary-strong` label (6.0:1 on the soft row) | User: "Blue active item" | Replaces the orange active state of the ported `saas/AppSidebar` (reason: D-03 keeps orange for brand accent only, and blue is the interactive colour). Orange stays for the logo, avatar and accent buttons. |
| D-15 | 2026-12-18 | **Shell and mock session (Phase 3, proposed by Claude):** one `SessionProvider` replaces each module's `AuthContext` and ai-credit-management's `RoleContext`. Sign-in keeps the source accounts, role choice, error text and 500 ms delay, and the existing `lms_user` storage key. Every role's home is `/` (ARCHITECTURE_PROPOSAL §3.3) instead of the source `/admin` and `/dashboard`; a deep link survives sign-in. The "view as role" control is app-wide, in the user menu, labelled **Demo** with a banner, and not a security boundary. New storage keys use `axle.<module>.<name>`. | Source `AuthContext`, `ProtectedRoute`, `LoginPage`, `RoleContext`, Survey `ErrorPage` | Header search and the notification bell are hidden until a module provides them, so they are not shown as controls that do nothing. Role-specific homes come with the role dashboards in Phase 8. |

## Open questions

| ID | Question | Blocks |
|---|---|---|
| ~~Q-01~~ | Sidebar: resolved by D-11. | – |
| ~~Q-02~~ | Primary blue: resolved by D-12 (`#1565F0`). | – |
| Q-03 | **AI Create Course editor** (`AICreateCoursePage.tsx`, the slide editor, a different page from the AI Course Generator): the code.zip version (2,685 lines: Global Settings, seek bar, completion criteria, section AI tools) and the Content-creation version (1,998 lines: template/theme picker, audio narration, organisation logo, instructor slide, translations) have each gained features. The AI Course Generator Figma does not include editor screens. Which version is the base, or should both feature sets be merged? | Phase 7 |
| Q-04 | Unrouted TrainingRequestPage / TrainingRequestAdminPage: keep, park or drop? | Phase 10 |
| Q-05 | Figma variables for the New Dashboard (needed for exact tokens). | Phase 2 polish (not blocking) |

## Follow-ups (not decisions yet)

| ID | Item | When |
|---|---|---|
| F-01 | Font sizes in components are still `text-[13px]` etc. Moving them to `--text-*` type tokens can change line heights, so it is a separate, visually reviewed step. | Before Phase 4 |
| F-02 | Status colours (`green-*`, `amber-*`, `red-*`, `blue-*` Tailwind palette in StatusBadge, Toast, Widgets) to become semantic `success`/`warning`/`danger`/`info` tokens. | Before Phase 4 |
| F-04 | Sidebar items are buttons that call `navigate()`, as in the source component, so they cannot be opened in a new tab. Consider links in `AppSidebar`. | Phase 4 |
| F-05 | Below 1024 px the sidebar starts collapsed; there is no off-canvas mobile menu yet. | Before mobile QA |
| F-03 | oxlint reports a11y/style warnings (prefer native `<progress>`/`<search>`, `autoFocus` in two stories, fast-refresh exports in Toast/Pagination). No errors; axe passes. Review case by case. | Phase 3 |
