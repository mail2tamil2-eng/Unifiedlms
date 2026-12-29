# Content Authoring module

Migrated in Phase 7a from the `Content-creation` repository (`Downloads/Content Authoring tool/Ai Scorm Generation`,
commit `e8a7968`) as it is (D-20, D-22). Course Creators build AI-generated SCORM courses, keep them in My Courses,
publish them to mock LMS tenants and translate published courses. Phase 7b added the code.zip-only editor
features on top (D-20, D-23, D-24).

| Page | Path | Notes |
|---|---|---|
| Dashboard (the Course Creator's Home since Phase 12, D-31; no separate sidebar item) | `/authoring` | Greeting with the signed-in user's first name, stats, recent course, course table; "Create New Course" opens the creation-method dialog |
| My Courses | `/authoring/courses` | Filter, search, publish/unpublish, duplicate, download, translate (published courses only), edit |
| Create Course and editor | `/authoring/courses/new` | Course details form → Generate Course → editor (sidebar outline, slide canvas, slide settings, template/theme, preview, publish). Workspace mode (D-21) |
| Edit course | `/authoring/courses/:courseId/edit` | Reopens the course's saved editor state; courses without one open the form with their name. Workspace mode |
| Translations | `/authoring/courses/:courseId/translations` | Publication gate, translate, review and approve, SCORM package per language |
| AI Course Generator (Phase 10a, code.zip) | `/authoring/ai-course-generator` | Course details → topic outline → generated course (edit, AI edit, preview, delete) → publish. D-29 |
| AI Quiz Generator (Phase 10a, code.zip) | `/authoring/ai-quiz-generator` | Source text, file or course file → token notice → questions (edit, delete, translate to more languages) → question bank / add to course; generation history. D-29 |
| PPT/PDF to SCORM (Phase 10b, code.zip) | `/authoring/courses/new/upload` (`?type=multi-format`) | Details and upload → global settings → slides (reorder by drag, Alt+Arrow or buttons; audio, transcript, seek bar) → preview → draft or publish. Edit reopens it for `origin: 'upload'` courses. D-29 |

Role: Course Creator. Data is the source mock data and stays in `localStorage` under the source keys
(`authoring-courses-v1` for courses, plus the translation workspace's per-course keys). There is no backend:
generation, translation and publishing are the source's simulations.

The header's **License Info** button and dialog (Phase 10b) were removed at your request (D-38); the dashboard's
"Used vs Available License" card still shows usage, and Publish is still blocked at the licence limit.
`CourseProvider` is the module's `Provider`.

## What changed from the source
- **Routes:** the source's `/dashboard`, `/courses`, `/ai-create-course` and `/courses/:id/translations` move under
  `/authoring` (`paths.ts`). The source `Layout` (sidebar, header, toaster) is replaced by the Axle KORP shell;
  `index.tsx` keeps the course store, the Create Course modal and the outlet context the pages read.
- **Save Draft and Edit** (approved, D-22): in the source, Save Draft only showed a toast, and Edit went to
  `/create-course`, which does not exist. Save Draft now stores the editor's state on the course
  (`draftDocument`, via `saveDraftDocument` in `context/CourseContext.tsx`), creating the course the first
  time and updating it after that; Edit opens it at `/authoring/courses/:id/edit`.
- **Persona:** the hard-coded "Dheva" greeting is the signed-in user's first name. The publish modal's mock tenants,
  including "Zell Learning", are unchanged: they are LMS tenants in the demo, not branding.
- **Accessibility** (so every page and the editor pass axe, WCAG 2.2 AA): switches, selects and icon buttons have
  names; the Create Course modal and slide library are dialogs (Escape closes the modal, focus moves in and back);
  the slide and the editor canvas are no longer nested `<main>` elements, and a long slide can be scrolled by
  keyboard; sidebar section and topic rows keep their mouse behaviour but the keyboard target is now a real button
  inside the row, so rows no longer wrap the options button inside `role="button"`, and focus is visible; small
  grey text is darker; the dashboard's orange "Resume Editing" button uses the `accent-strong` token (white on orange-500 is 2.9:1); the slide footer mutes its
  text colour instead of fading the whole footer, which had put the Next button under 4.5:1; entrance animations
  respect "reduce motion" (`MotionConfig`).
- **Publishing from the editor** (Phase 7b, D-23): when the publish dialog finishes, the course is saved as
  Published with the snapshot its translations use, and **Translate course** opens them. A course that was
  never published needs a free licence, as in My Courses.
- **Course details from code.zip** (Phase 7b, D-24): Skill Level, Industry and Course Outcomes (with "AI Generate")
  on the Create Course form, kept with the draft.
- **Layout & Branding from code.zip** (Phase 7b, D-24): favicon (used by the SCORM player page), header and footer
  text, and a custom background colour. The uploaded logo now appears on slides (it did not in the source), and
  slide buttons choose readable text on any brand colour.
- **Section tools from code.zip** (Phase 7b, D-24): Duplicate section and Regenerate outline in the section menu.
- **Background music and slide duration** were listed as code.zip extras but already exist here (D-24 7b.5); the
  Player Settings card's inputs are now labelled.
- **Loading:** the editor and the translation page load on first use (bundle size, F-07).
- **Dependency:** `motion` (12.23.24, exact) for the source's entrance and modal animations.
- **Imports:** the source's `components/saas` imports are the shared `@/design-system`.

### Unused code removed under strict TypeScript
None of this was reachable from the UI.
- `AICreateCoursePage`: `updateSlideType`, `saveSlideEdits`, `addSlide`, `handleLogoUpload`, `uid()`, the unused
  `createDraft` destructure, `previewTemplate` and `footerIncludeOrgName` state, `isDark`, `preset`, the `Breadcrumb`
  import. `logoPreview` keeps its initial value only (its setter was used only by `handleLogoUpload`);
  `editingTitle`/`editingContent` keep only their setters.
- `ScormPreviewModal`: `isQuizSlide`, `quizOptions`, `correctIdx`; the `scormPlaying`, `scormSelectedAnswer` and
  `scormAnswerChecked` values (their setters are still used).
- `EditorTopToolbar`: unused `courseTitle`, `language`, `isSidebarCollapsed` props in the destructure.
  `CourseSidebar`: unused `onOpenCourseSettings` in the destructure. `SlideSettingsPanel`: the `Globe` import.
  `SlideLibraryModal`: an unused parameter renamed `_opt`. Unused imports elsewhere.
- Type fixes: `CompletionCriteriaSource` includes `'final-assessment'` (already used by the form).

## Not changed yet
- Inline style colours are the source's hex values, not tokens (F-10). oxlint reports 96 warnings here, all source
  patterns; there are no errors.
- The publish dialog's "Download SCORM" button does nothing, as in the source.

## Tests
- `tests/authoring.spec.ts`: access, workspace mode, the form, outline editing (rename, slide library, add
  section), Save Draft → Edit round trip, preview, publish, and axe on every page and the editor. These replace the
  source's setup/outline/presentation specs and the second translation test, which fail on the source HEAD
  because they drive an older wizard.
- `tests/authoring-translation.spec.ts`: the source's publication-gate and translated-preview tests, ported
  with new paths.
- `tests/authoring-generators.spec.ts`: the AI Course Generator (details, outline, course, delete confirm,
  publish, start over) and AI Quiz Generator (token notice, generate, delete selected, translate, history), with axe.
- `tests/authoring-upload.spec.ts`: PPT/PDF to SCORM from the Create Course dialog (upload, settings, keyboard and
  button reorder, preview, publish, Edit reopens it), the Multi-format option, no License Info in the header (D-38), with axe.
- Storybook: `Modules/Content Authoring`.

See DECISIONS.md D-20, D-21, D-22, D-29.
