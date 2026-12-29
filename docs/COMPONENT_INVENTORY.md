# Component Inventory — Unified LMS

**Date:** 2026-12-17 · Audit only.
Counts are from source files. "Live" means reachable from the module's router. Module keys follow DESIGN_AUDIT.md.

---

## 1. Shared component libraries that already exist

### 1.1 `components/saas/`: the de facto design system (V2)
Identical in **CA, CR, CO** (only `Toast.tsx` differs in CA). EC holds a re-themed fork (orange) where 21 of 26 files differ in colour classes only. Each component has a sibling `*.stories.tsx`.

| Component | Purpose / API notes | In EC fork |
|---|---|---|
| `Button` | variants primary, secondary, soft, ai-outline, accent, inverse, link, danger…; sizes; `forwardRef`; focus ring | re-themed |
| `IconButton` | **requires `label`** → aria-label | re-themed |
| `StatusBadge` | tone + text (never colour-only) | re-themed |
| `Chip` | filter/selection chips | re-themed |
| `FormField`, `TextInput`, `TextArea`, `SelectInput` | visible label, hint, `role="alert"` error | re-themed |
| `Checkbox`, `Toggle` | accessible borders `#6B7280` | re-themed |
| `SelectionCard` | radio-like card picker | re-themed |
| `SectionCard` | titled content card | identical |
| `PageHeader` | title, description, actions | re-themed |
| `ActionBar` | sticky footer actions | identical |
| `Avatar` | initials / image | identical |
| `SearchBar` | labelled search input | re-themed |
| `Tabs` | Radix tabs | re-themed |
| `Accordion` | Radix accordion | re-themed |
| `DropdownMenu` | Radix menu | re-themed |
| `Tooltip` | Radix tooltip | identical |
| `Modal`, `ConfirmDialog` | Radix dialog | re-themed |
| `Toast` → `AppToaster`, `notify.*` | sonner wrapper | differs (3 versions) |
| `DataTable` | sortable table | re-themed |
| `Pagination` | page controls | re-themed |
| `AppHeader` | 80 px app header slot layout | re-themed |
| `AppSidebar` | grouped nav, collapse, badges, tooltips, `aria-current` | re-themed |
| `Widgets` | `StatWidget`, `ProgressWidget`, `ProgressBar`, `ActivityList`, `EmptyState` | re-themed |
| `tokens.ts` (`SAAS`) | palette constants | EC adds gradient, success, warning |
| `index.ts` | barrel | identical |

### 1.2 `components/ui/`: shadcn/Radix primitives (template)
**53 files, byte-identical in every Figma Make-derived module** (LMS, SVA, SVU, CA, CR, CM; CO has 40, EC has a subset). Themed with the default shadcn tokens (`--primary:#030213`), so they are **not on-brand**. Actual use by app code is very low: in LMS/SVA/SVU only `badge`, `dialog`, `alert-dialog` and `sonner` are imported outside `ui/`.

`accordion, alert, alert-dialog, aspect-ratio, avatar, badge, breadcrumb, button, calendar, card, carousel, chart, checkbox, collapsible, command, context-menu, dialog, drawer, dropdown-menu, form, hover-card, input, input-otp, label, menubar, navigation-menu, pagination, popover, progress, radio-group, resizable, scroll-area, select, separator, sheet, sidebar, skeleton, slider, sonner, switch, table, tabs, textarea, toggle, toggle-group, tooltip, use-mobile, utils (cn)` + `figma/ImageWithFallback`.

### 1.3 EC `components/shared/` (module helpers worth promoting)
`Layout`, `FilterBar`, `StatusPill`, `InvoiceModal`, `Segmented` (+ others in folder).

### 1.4 CM `.cm-*` CSS components
`cm-button` (113 uses), `cm-icon-button` (28), `cm-dialog` + `cm-dialog-actions` (23), `cm-section-head` (19), `cm-text-button` (18), `cm-error` (17), `cm-table-wrap` (15), `cm-card` (15), `cm-hint` (12); React helpers `MultiCheckDropdown`, `ManagerPagination`, `ManagerNavigation`, `Disclosure`, `Reorder`, `BulkUploadParts`.

---

## 2. App-level components per module

| Component | LMS | SVA | SVU | CA/CR | EC | CM | Notes / unify into |
|---|---|---|---|---|---|---|---|
| `Layout` (shell) | ✔ live | – | – | ✔ (saas) | ✔ shared | ✔ legacy | **AppShell** |
| `Sidebar` | ✔ live (8 items) | dead copy | dead copy | ✔ (saas) | – | ✔ | AppShell / AppSidebar |
| `Header` | ✔ live | dead copy | dead copy | ✔ (saas) | – | ✔ own | AppShell / AppHeader |
| `RootLayout` | – | ✔ live (placeholder nav) | – | – | – | – | replace with AppShell |
| `AppLayout` | – | – | ✔ live (56 px rail) | – | – | – | replace with AppShell |
| `AdminSidebar` | – | returns `null` | used by dead pages | – | – | – | drop (dead) |
| `ViewSwitcher` | – | unused | – | – | – | – | dev role switcher |
| `Breadcrumb` | ✔ | dead | dead | ✔ | – | – | Breadcrumb |
| `ProtectedRoute` | ✔ live | dead | dead | ✔ (not wired) | – | – | **RouteGuard** (role-aware) |
| `LicenseInfo` | ✘ removed (D-38) | – | – | ✔ | – | – | header slot widget |
| `StatsCard`, `Hero`, `RecentCourse` | ✔ Dashboard | dead | dead | ✔ | – | – | StatWidget / Hero |
| `CourseTable`, `DashboardCourseTable` | ✔ | dead | dead | ✔ | – | – | DataTable |
| `CreateCourseModal` | ✔ | dead | dead | ✔ | – | – | Modal |
| `EmptyState` | – | – | ✔ | (Widgets) | – | – | EmptyState |
| `ErrorPage` | – | – | ✔ route errorElement | – | `OnHoldPage` | – | ErrorPage |
| `SurveyHeader` | – | – | present, not used by live pages | – | – | – | PageHeader + ProgressBar |
| Editor set: `EditorTopToolbar`, `SlideSettingsPanel`, `SlideLibraryModal`, `ThemePopover`, `TemplatePopover`, `CourseSidebar`, `CoursePresentation`, `CourseSlideContent`, `ScormPreviewModal`, `PublishModal`, `TranslationWorkspace`, `TranslatedCoursePreview` | – | – | – | ✔ CA/CR | – | – | stay **module-specific** (authoring) |
| `CreditStatusBadge`, `CreditFormPage` | – | – | – | CR | – | – | StatusBadge / FormPage template |

## 3. Pages per module (live routes only)

| Module | Live pages (lines) |
|---|---|
| LMS | LoginPage 185 · SiteAdminPage 634 · Dashboard 91 · CoursesPage 121 · ResumePage 420 · CreateCoursePage 2,505 · AIQuizGeneratorPage 917 · AICoursePage 2,165 · AICreateCoursePage 2,685 · EcommercePage 652 · CouponManagementPage 558 · ~~CompetencyManagementPage 1,179~~ *(obsolete, confirmed by user)* · ProfilePage 247 |
| SVA | SurveyManagementPage 600 · SurveyBuilderPage 1,451 · SurveyDetailsPage 485 |
| SVU | MySurveysPage 340 · TakeSurveyPage 464 · SurveyResponsePage 403 |
| CA | Dashboard 88 · CoursesPage 59 · AICreateCoursePage 1,998 · TranslationsPage |
| CR | CA pages + TenantCreditPage · PlanManagementPage · CreditMonitoringPage · (OrgCreditDashboardPage, CreditTransactionHistory present) |
| CO | single screen: App, SourceForm, SourcePreview, Chat, Report (430 lines total) |
| EC | admin: CoursePricing, CouponManagement, AdminOrders, GstInvoices, EcommerceSettings · learner: Catalogue, Cart, Checkout, Payment, MyOrders · OrderDetails (both) · OnHold |
| CM | CompetencyManagementPage (entry) → CompetencyLibrary, LibraryCreate/Settings/BulkUpload, Editor, AssignmentConfiguration/Skills, ManualAudience, Workflows, AdminReports, AdminProofs, ManagerProgress/Proofs/Review, LearnerProgress, LearnerSkillReport, CareerProgressionConfig · ProfilePage |
| FIG (to build) | Admin Dashboard + Report · Trainer Dashboard · Reporting Manager Dashboard, Team Report, My Team (Team Skill Insight) · Learner Dashboard (+ My Skills) |

**Dead code shipped by Figma Make copies (not to migrate):** SVA and SVU each contain ~17 unrouted pages (the whole LMS template plus TrainingRequest pages). `CreateCoursePage.tsx.backup` exists in LMS, SVA, SVU and CA. TrainingRequestPage and TrainingRequestAdminPage (962 + 1,054 lines) are **not routed anywhere**. **Ask before discarding**: they may be unfinished features.

## 4. Mock data inventory

| Module | Data | Shape / location | Persistence |
|---|---|---|---|
| LMS | Users | `MOCK_USERS` in AuthContext (site_admin + 2 course creators, tenants `tenant-1`/`tenant-2`) | `localStorage.lms_user` |
| LMS | Courses, licences | `ALL_COURSES` in CourseContext (`Course {id:number, name, status: draft\|published, publishedVersion, canDownload, isEdited, tenantId, createdBy}`) | memory |
| CA / CR | Courses, licences | Same CourseContext lineage (diverged: 373 vs 374 lines) | `localStorage.authoring-courses-v1` |
| CA / CR | Course content, translations | `courseContent.ts`, `translation/model.ts` | localStorage |
| CR | Credits | `creditTypes.ts` (Plan, TenantCredit, CreditStatus…) + page seed arrays | memory |
| SVA | Surveys, templates, cohorts, departments, designations, learners | inline in SurveyManagementPage / SurveyBuilderPage (`Survey {id:number, status: draft\|scheduled\|active\|closed …}`) | memory |
| SVA | Responses / aggregates | inline in SurveyDetailsPage (`RespondentResponse`, `AggregateData`) | memory |
| SVU | Assigned surveys, questions, answers | inline (`UserSurvey {status: yet_to_start\|pending\|completed\|expired}`) | memory |
| CO | Sources, sessions, coach name | `model.ts` + fixtures | `localStorage.axle-ai-coach-v1` |
| EC | Courses/prices, coupons, orders, invoices, GST | `domain/seed.ts` (113 lines), `types.ts`, `calc.ts` | `localStorage.axle-ecommerce-v1` |
| CM | Frameworks, skills, levels, employees (1,005), plans, proofs | `model.ts` (405), `workflowModel.ts` (394), `managerModel.ts` | `localStorage.axle-competency-v1` |

**Overlaps that need a shared model:** User/Employee (5 different shapes), Course (LMS/CA vs EC catalogue vs CO enrolled courses vs CM course progression), Tenant (`tenant-1` in LMS vs `t4` in CR), Role (see TECHNICAL_RISK_REGISTER R-07).
