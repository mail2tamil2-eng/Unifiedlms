# AI Coach module

Migrated from the `Ai-coach` repository (commit `6a36854`) in Phase 5. Admins turn course knowledge (typed, or
extracted from a TXT, DOCX or PPTX upload) into a course coach, preview it, then publish. Learners ask that coach
questions from the course page. During an assessment the coach refuses to give answers.

| Page | Path | Roles |
|---|---|---|
| Knowledge Sources (add, edit, preview, publish, deactivate, delete) | `/ai-coach/sources` | Org Admin, Course Creator (the source's single "Admin" role) |
| Conversation History (filters, read-only details) | `/ai-coach/conversations` | Org Admin, Course Creator |
| My Courses (course page with the coach chat; sidebar label "Courses with AI Coach" since Phase 12) | `/ai-coach/courses` | Learner |

`/ai-coach` sends each role to its first page. Data is saved in localStorage under `axle-ai-coach-v1`, as
before. There is no backend: answers come from the published knowledge text (`model.ts`). PDF extraction fails
on purpose, as in the source.

## What changed from the source
- Shell: the source sidebar, header, mobile nav, empty notifications dialog and Toaster are replaced by the
  Axle KORP shell. The source's page state is now these routes.
- Styles: `coach.css` is scoped to `.coach-module`. Page title is 20 px (D-04). Matching hex values are design tokens.
- Learner ID text in Conversation History is `gray-500` instead of `gray-400`, to pass WCAG AA contrast.
- `jszip` is loaded only when a DOCX/PPTX is uploaded.
- Tests: `model.test.ts` is unchanged. The source Playwright specs expected UI removed upstream (role select,
  Coach Settings), so they are rewritten in `tests/ai-coach.spec.ts`. See DECISIONS.md D-18.
