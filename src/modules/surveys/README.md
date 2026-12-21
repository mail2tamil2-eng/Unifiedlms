# Surveys module

Migrated in Phase 9 from the Survey Admin (`admin.zip`) and Survey User (`SURVEY.zip`) prototypes. It is two
modules that share one store (as E-Commerce, D-17). See DECISIONS.md D-28.

| Page | Path | Roles | Source |
|---|---|---|---|
| Survey Management (Surveys and Templates tabs) | `/admin/surveys` | Org Admin | SurveyManagementPage |
| Create Survey (from a template with `?template=<id>`) | `/admin/surveys/new` | Org Admin | SurveyBuilderPage |
| Edit Survey | `/admin/surveys/:id/edit` | Org Admin | SurveyBuilderPage |
| Survey Details (Response Analysis, Individual Responses) | `/admin/surveys/:id` | Org Admin | SurveyDetailsPage |
| My Surveys | `/surveys` | Learner | MySurveysPage |
| Take Survey | `/surveys/:id/take` | Learner | TakeSurveyPage |
| My Response | `/surveys/:id/response` | Learner | SurveyResponsePage |

## Data
`domain/seed.ts` holds the sources' sample data unchanged. `domain/store.tsx` keeps admin surveys, templates,
learner drafts and submissions in the browser under `axle-surveys-v1`. The admin and learner lists keep their own
sample data because their IDs don't match. `domain/model.ts` holds the rules (validation, publish or schedule,
audience size, CSV), unit-tested in `model.test.ts`.

## Shared pieces
`components/QuestionField.tsx` renders all 7 question types for taking and for reading answers;
`components/QuestionEditor.tsx` edits them in the builder; `components/AudiencePicker.tsx` holds the audience
tabs and exclusions. Survey statuses use the design system's `StatusBadge`.

## Not simulated (no backend)
Publishing to learners, reminders and the delivery of new surveys to My Surveys.

## Tests
`tests/surveys.spec.ts`: learner list, take (required check, draft, clear, submit), response and print; admin list,
duplicate, delete, templates, details and both CSV downloads; the builder (validation, audience with an exclusion,
question types, schedule, edit, Use Template, Select from Template, Save as template); role guards; axe on every page.
