# Design Audit — Unified LMS

**Date:** 2026-12-17 · Audit only, no design changes made.
**Method:** Design findings come from source code (Tailwind classes, CSS, token files) counted across each module's **live (routed) files only**, plus screenshots of the Figma "New Dashboard → Final design" section. Running apps were not screenshotted (no dependencies installed).

Module keys: **LMS** = Revamp LMS (code.zip) · **SVA** = Survey Admin · **SVU** = Survey User · **CA** = Content Authoring · **CR** = AI Credit Mgmt · **CO** = AI Coach · **EC** = E-Commerce · **CM** = Competency · **FIG** = Figma New Dashboard.

---

## 1. Summary

There are **four visual systems** today, plus the new Figma direction:

| System | Used by | Character |
|---|---|---|
| **V1 Figma Make legacy** | LMS, SVA, SVU | Raw Tailwind utilities, hard-coded hex values, system font, no tokens (shadcn `theme.css` left at default `--primary:#030213` and never used for brand), orange or blue accents chosen per page |
| **V2 SaaS design system (blue)** | CA, CR, CO | `components/saas/` + `SAAS` tokens, Nunito Sans, primary `#1565F0`, WCAG 2.2 AA-checked, Storybook |
| **V3 SaaS re-themed (orange)** | EC | Same components, primary gradient `#F16C35 → #F6A117` with dark text |
| **V4 Competency CSS** | CM | 8.6k lines of global `.cm-*` CSS, primary `#2D74FA`, larger type (15–16 px body) |
| **FIG New Dashboard** | not implemented | Navy icon rail, blue-600 primary `#155DFC`, card grid dashboards by role |

The good news: **V2, FIG and SVA already agree on a blue primary** (`#1565F0` ≈ `#155DFC`; SVA uses Tailwind `blue-600`/`#155DFC`). EC's orange and LMS's orange active states are the outliers.

---

## 2. Colour systems

| | LMS | SVA | SVU | CA / CR / CO | EC | CM | FIG (sampled) |
|---|---|---|---|---|---|---|---|
| Primary action | mixed: blue-600 buttons, **orange-500/600 nav active**, purple and indigo per page | blue-600 / `#155DFC`, `#1447E6`; indigo `#4F39F6` | blue-600 progress, **orange-500** logo/avatar/focus | **`#1565F0`** (hover `#1A63E8`) | **gradient `#F16C35→#F6A117`**, dark text | **`#2D74FA`** / action `#2463D6` | **`#155DFC`** (blue-600) |
| Accent | orange `#F48120`/`#F05A28` | `#F05A28` logo | orange-500 | orange `#F97316` (dots only), `#C2410C` buttons | `#C2410C` text/focus | – | orange for leaderboard and deadline chips |
| Brand navy | `#134780` (30×) | `#154880` logo | – | `#134780` | `#134780` | – | **rail `#1E3A8A`** (blue-900) |
| Text | gray-900/`#101828`, gray-700 | gray-900 | gray-900 | `#111827` / `#374151` / `#6B7280` | `#111827` / `#4B5563` | `#111827` / `#526176` | near-black / gray |
| Page bg | gradient gray-50→gray-100 | gray-50 | gray-50 | `#F9FAFB` | `#F9FAFB` | own | `#F9FAFB` |
| Status | green/amber/red Tailwind | green/red/purple | green/amber/red | Published green-100/800, Draft amber-100/800 | green `#15803D`, warning `#B45309` | own | tinted pills: green, teal, amber, orange, red |
| Colour-family usage (live files) | gray 1739, blue 261, **purple 216**, orange 188, red 178, indigo 150 | gray 286, blue 110, red 47 | gray 145, blue 40, green 35 | via tokens | via tokens + hex | CSS vars | — |

**Inconsistencies**
1. Three different "primary" blues (`#1565F0`, `#155DFC`, `#2D74FA`) and one orange gradient.
2. LMS uses **orange for the active nav** while its buttons are blue, and adds purple and indigo per page, so it has no single primary.
3. The shadcn `ui/*` primitives in every module are themed **near-black** (`--primary:#030213`), so any `ui/button` renders black, not brand.
4. Known contrast failures fixed in V2 but still present in V1 (documented in CA's CLAUDE.md): white on orange-500 (2.8:1), `#D1D5DB` field borders (1.5:1), `#9CA3AF` placeholders (2.5:1), gray-400 icons.

## 3. Typography

| | LMS / SVA / SVU | CA / CR / CO | EC | CM | FIG |
|---|---|---|---|---|---|
| Font | **System default** (`fonts.css` empty) | **Nunito Sans** (CR's `index.css` also declares Inter) | Nunito Sans | Nunito Sans (`@fontsource`) | Looks like Inter or Geist (**not verified**: variables unreadable) |
| Body / controls | `text-sm` 14 px (552×), `text-xs` 12 px (395×) | 13 px dense | 13 px (`text-[13px]` 48×), 12 px | **15–16 px**, minimum 14 | ~14–16 px |
| Page title | `text-2xl` | 20 px / 700 | `text-xl` | 20 px | ~32 px bold blue greeting |
| Scale | ad hoc Tailwind steps | documented: 12/13/14/20/36 | arbitrary px values | documented: 14/15/16/17/20 | — |

**Inconsistencies:** three type densities (12–13 px dense in V2, 14 px in V1, 15–16 px in CM) and three font stacks. CM deliberately raised sizes for readability (DESIGN_READABILITY_REVIEW.md), while V2 deliberately keeps them dense. **This needs a product decision.**

## 4. Spacing, radius, elevation

| | LMS | SVA / SVU | V2 SaaS (documented) | EC | CM | FIG |
|---|---|---|---|---|---|---|
| Spacing | `p-8` main, mixed | `px-8`, `p-6` | 4 px base, 8 px rhythm; card padding 20–24 | V2 | own CSS | ~24 px gutters, ~20 px card padding |
| Radius | `rounded-lg` 406, `-full` 195, `-xl` 152 | `rounded-lg` dominant | buttons 7–9, inputs 8, cards 12, dashboard 16 | `rounded-2xl` 22 | own | ~8–12 px cards, pill badges |
| Shadow | `shadow-sm`/`md` | `shadow-sm` | cards `shadow-sm`, popovers custom, modals `shadow-2xl` | V2 | own | soft card shadow |

## 5. Layout and shell

| | Sidebar | Header | Content width | Page header |
|---|---|---|---|---|
| **LMS** | Fixed white, **256 ↔ 80 px**, motion-animated, image logo, orange active pill, "Powered by NOVACTECH" footer | Fixed **80 px**, search (max-w-2xl), LicenseInfo, bell, avatar menu (Profile/Logout) | fluid, `p-8` | Breadcrumb component |
| **SVA** | Fixed white, 256 ↔ 80 px, **text logo "Axle Studio"**, **placeholder icons (no nav)** | Fixed 80 px, search max-w-md, hard-coded "John Doe / Manager" | fluid | inline breadcrumb + back button |
| **SVU** | **56 px icon rail**, 2 dead buttons | **56 px** header, "A" tile logo, "Jai Vishnu / User" | `max-w-4xl` survey pages | inline breadcrumb |
| **V2 (CA/CR/CO)** | `saas/AppSidebar`: grouped NavGroups, collapsible, badges, tooltips, `aria-current` | `saas/AppHeader` **80 px**, `shadow-sm` | fluid | `saas/PageHeader` |
| **EC** | V2 AppSidebar with groups (E-Commerce / On hold) + "View as" role switch | V2 AppHeader + cart badge | fluid | V2 |
| **CM** | Legacy LMS Sidebar | Own header (190 lines) | own | own back buttons and tabs |
| **FIG** | **~64 px navy icon rail**, bright-blue active tile, 12 icons | **~68 px white** header: search, bell with count, avatar + name + role | fluid card grid (3 columns at 1440) | **Tabs** (Dashboard / My Courses / Report) with blue underline |

**Inconsistencies:** five shells, header heights of 56/68/80 px, sidebar width of 56/64/80/256 px, and three different logo treatments (JPG image, text "Axle Studio", SVG). Product naming also varies: "Axle KORP", "Axle Studio", "NOVACTECH" and "Novac Learning".

## 6. Component-level comparison

| Component | LMS / SVA / SVU (V1) | V2 SaaS | EC | CM | FIG |
|---|---|---|---|---|---|
| **Buttons** | Inline Tailwind on every page; blue-600, orange gradients, gray outline; sizes vary | `Button` variants: primary, secondary, soft, ai-outline, accent, inverse, link, danger…; sizes; focus ring | re-themed `Button` (`.btn-primary` gradient) | `.cm-button` (113 uses) | solid blue, rounded, icon + label ("Calendar", "Resume Course") |
| **Forms** | Raw `<input>` with gray-200 borders, ad hoc labels and errors (SurveyBuilder uses `fieldErrors` + toast) | `FormField` + `TextInput`/`TextArea`/`SelectInput`, `Checkbox`, `Toggle`; visible label; `role="alert"` errors | V2 | `.cm-*` fields, `MultiCheckDropdown` | search field only |
| **Tables** | `CourseTable` / `DashboardCourseTable` (custom), survey lists as cards or rows | `DataTable` + `Pagination` | V2 DataTable | `.cm-table-wrap` (15×), `ManagerPagination` | leaderboard rows, ranked lists |
| **Cards** | `StatsCard`, `RecentCourse`, `Hero`, ad hoc | `SectionCard`, `SelectionCard`, `Widgets` (StatWidget, ProgressWidget, ProgressBar, ActivityList, EmptyState) | V2 + shared | `.cm-card` | stat tiles with tinted fills, donut/bar chart cards, list cards |
| **Modals** | `CreateCourseModal` (custom), shadcn `dialog`/`alert-dialog`, inline overlays in SurveyBuilder | `Modal` + `ConfirmDialog` (Radix) | V2 + `InvoiceModal` | `.cm-dialog` (23×) | — |
| **Dropdowns** | Custom `useState` + outside-click (Header, SurveyBuilder "Add question") | `DropdownMenu` (Radix) | V2 | `MultiCheckDropdown` | "Last 7 Days" filter menu with check |
| **Status badges** | Ad hoc coloured spans per page (draft, active, scheduled, closed, pending, expired) | `StatusBadge` (tone + text), `Chip` | `StatusPill` (shared) | own | tinted pills (E-learning / Virtual / Event / Classroom; "6d left") |
| **Toasts** | `sonner` `toast.*` directly | `AppToaster` + `notify.*` wrapper | V2 | own | — |
| **Tabs** | Custom button groups (list/templates; analysis/responses) | `Tabs` (Radix) | `Segmented` | own | underline tabs |
| **Empty / error states** | SVU only: `EmptyState`, `ErrorPage` | `Widgets.EmptyState` | `OnHoldPage` | own | "No learners assigned" |

## 7. Interaction patterns

| Pattern | Variants found |
|---|---|
| Motion | LMS sidebar animates every item on mount (staggered `x:-20`, icon wiggle on active). V2 uses minimal motion and documents `prefers-reduced-motion`. SVU has a progress-bar animation. |
| Outside-click handling | Hand-written `mousedown` listeners in Header (LMS), RoleSwitcher (CR), SurveyBuilder (SVA), versus Radix in V2 |
| Role switching | Real mock login (LMS AuthContext) · header "Switch Role" dropdown (CR) · "View as" toggle (EC) · role dropdown (CO) · floating "Switch to Admin/User View" (SVA's `ViewSwitcher`, unused) · in-page role previews (CM) |
| Back navigation | Breadcrumb component (LMS) · inline breadcrumb + back arrow (SVA/SVU) · back buttons at top (CM) |
| Validation | Toast-only errors (SVA builder, SVU take survey) versus inline `role="alert"` (V2) |
| Persistence feedback | "Save draft" toasts with nothing actually saved (SVU, SVA) versus real `localStorage` persistence (CA, EC, CM, CO) |

## 8. Accessibility snapshot
- **V2/EC:** documented WCAG 2.2 AA; Storybook a11y set to `error` for `SaaS/*` stories; `IconButton` requires `aria-label`; `aria-current` in nav.
- **V1 (LMS/SVA/SVU):** icon-only buttons without labels (bell, rail icons), placeholder contrast failures, clickable `<div>`s (profile menu), sidebar collapse button without a label, `title` used as a tooltip.
- **CM:** readability-focused sizing; 61 inline styles; global CSS.
- **FIG:** small grey secondary text (~11–12 px) on tinted stat tiles may fail 4.5:1. Verify with real token values before adopting.

## 9. Reusable-component opportunities (prioritised)

1. **App shell** (`AppShell` = rail/sidebar + header + tabs). Replaces 5 shells; adopt FIG's structure built on V2 `AppSidebar`/`AppHeader` internals.
2. **StatusBadge / Chip** with a single status vocabulary map (course, survey, order, credit, competency).
3. **DataTable + Pagination + FilterBar + SearchBar.** Every module has lists with search, filter and pagination.
4. **Dashboard widgets:** StatTile, DonutCard, BarChartCard, RankedList/Leaderboard, ProgressList, EventList (FIG needs all of them; V2 `Widgets` covers part).
5. **FormField family + Toggle/Checkbox/Radio + Date/Time inputs** (SVA builder and CM assignment need date/time).
6. **Modal / ConfirmDialog / Drawer.**
7. **PageHeader + Breadcrumb + Tabs.**
8. **EmptyState / ErrorPage / OnHold.**
9. **Question renderer** (7 question types) shared by Survey Builder preview, Take Survey and Survey Response.
10. **Role switcher (dev/demo only)** to replace 5 ad hoc versions.

## 10. Recommended design reference

**Recommendation: a two-part reference.**

| Layer | Reference | Why |
|---|---|---|
| **Visual direction** (shell, dashboard layouts, page composition) | **Figma "New Dashboard → Final design"** | It is the newest intent, covers all four roles (Admin, Trainer, Reporting Manager, Learner), and its blue primary already matches V2 and SVA. It is a design, not code. |
| **Component and token foundation** (what code is built from) | **Content Authoring `components/saas/` + `SAAS` tokens + CLAUDE.md rules** (identical copies in CR and CO) | Only system with documented tokens, a WCAG 2.2 AA contrast table, Storybook stories for every component, a11y tests, typed props and Radix primitives. It is already reused by 4 repos, so it is the de facto shared library. |

**Why not the others (even where they look stronger):**
- **E-Commerce** has the cleanest *code architecture*, but its orange gradient forces dark text on primary buttons and departs from the blue in FIG/V2/SVA. Recommend keeping its structure (domain/store/calc) as the **module architecture template**, but **not** its theme.
- **Competency** has the most refined readability work, but it is a global CSS system (`.cm-*`) that would conflict with Tailwind and the shared components. Keep its **type-scale findings** as input to the token decision.
- **Revamp LMS / Survey** carry the most features, but they have no tokens, use the system font, have contrast failures and inconsistent accents.

**Decisions** (status 2026-12-18, see DECISIONS.md): primary blue with orange accent (D-03); standard SaaS type scale with Nunito Sans (D-04); Axle KORP (D-05); white SaaS sidebar (D-11).

Original questions:
1. **Primary colour:** blue (`#155DFC` FIG / `#1565F0` V2) vs E-commerce orange gradient. Recommendation: **blue**, with orange as the brand accent only.
2. **Sidebar:** FIG navy icon rail (64 px) vs V2 white expandable sidebar (256/80 px). Many modules have 5–10 nav items with labels; an icon-only rail needs tooltips plus a second-level nav (the FIG page tabs).
3. **Font:** Nunito Sans (used by 5 repos) vs the font in FIG (looks like Inter; please confirm).
4. **Density:** V2 13 px vs CM 15–16 px body. Recommendation: 14 px body, 13 px dense tables, 12 px minimum; confirm.
5. **Brand name in the shell:** Axle KORP vs Axle Studio vs NOVACTECH.
