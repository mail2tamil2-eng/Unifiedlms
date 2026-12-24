import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  answeredCount, audienceChips, audienceLabel, audienceSize, daysUntil, duplicateOf, EMPTY_AUDIENCE, exclusionPool,
  isAnswered, missingRequired, newQuestion, progressPercent, publishKind, ratingEndLabels, responseRate, responsesCsv,
  saveError, settingsErrors,
} from './model.ts';
import { LEARNERS, RESPONDENTS, SURVEYS, TAKE_QUESTIONS } from './seed.ts';

test('answers: empty strings and empty selections do not count', () => {
  assert.equal(isAnswered(''), false);
  assert.equal(isAnswered([]), false);
  assert.equal(isAnswered(undefined), false);
  assert.equal(isAnswered(0), true);
  assert.equal(isAnswered(['React']), true);
  const answers = { q1: 'Engineering', q2: [], q3: 4 };
  assert.equal(answeredCount(TAKE_QUESTIONS, answers), 2);
  assert.equal(progressPercent(TAKE_QUESTIONS, answers), 25);
  assert.deepEqual(missingRequired(TAKE_QUESTIONS, answers).map((q) => q.id), ['q2', 'q4', 'q5']);
});

test('rating end labels come from the "1 = …, 5 = …" description', () => {
  assert.deepEqual(ratingEndLabels('1 = Beginner, 5 = Expert'), ['Beginner', 'Expert']);
  assert.deepEqual(ratingEndLabels('1 = Poor, 5 = Excellent'), ['Poor', 'Excellent']);
  assert.equal(ratingEndLabels('Rate it'), null);
  assert.equal(ratingEndLabels(undefined), null);
});

test('settings step: title and both dates are required, end after start', () => {
  assert.deepEqual(settingsErrors({ title: ' ', startDate: '', endDate: '' }), {
    surveyTitle: 'Survey title is required', startDate: 'Start date is required', endDate: 'End date is required',
  });
  assert.deepEqual(settingsErrors({ title: 'T', startDate: '2026-06-02', endDate: '2026-06-01' }), { endDate: 'End date must be after start date' });
  assert.deepEqual(settingsErrors({ title: 'T', startDate: '2026-06-01', endDate: '2026-06-02' }), {});
});

test('save: drafts need only a title; publishing needs valid questions and dates', () => {
  const ok = { title: 'T', startDate: '2026-06-01', endDate: '2026-06-02', questions: [{ ...newQuestion('open-ended', 'a'), title: 'Q' }] };
  assert.equal(saveError('draft', { ...ok, title: '' }), 'Survey title is required');
  assert.equal(saveError('draft', { ...ok, questions: [], startDate: '' }), null);
  assert.equal(saveError('draft', { ...ok, questions: [newQuestion('rating', 'b')] }), 'All questions must have a title');
  assert.equal(saveError('active', { ...ok, questions: [] }), 'Please add at least one question');
  assert.equal(
    saveError('active', { ...ok, questions: [{ ...newQuestion('dropdown', 'c'), title: 'Pick', options: ['Only'] }] }),
    'Multiple choice and dropdown questions must have at least 2 options',
  );
  assert.equal(saveError('scheduled', { ...ok, endDate: '' }), 'Please set start and end dates for scheduled/active surveys');
  assert.equal(saveError('active', { ...ok, endDate: '2026-05-01' }), 'End date must be after start date');
  assert.equal(saveError('active', ok), null);
});

test('publishing schedules a survey whose start is ahead', () => {
  const now = new Date('2026-06-01T12:00:00');
  assert.equal(publishKind('2026-06-10', now), 'scheduled');
  assert.equal(publishKind('2026-05-10', now), 'active');
  assert.equal(publishKind('', now), 'active');
});

test('exclusions: pool follows the audience; cohorts alone add nobody', () => {
  assert.equal(exclusionPool(EMPTY_AUDIENCE, LEARNERS).length, 8);
  assert.equal(exclusionPool({ ...EMPTY_AUDIENCE, all: true }, LEARNERS).length, 8);
  assert.deepEqual(
    exclusionPool({ ...EMPTY_AUDIENCE, learners: ['user-2'], departments: ['Engineering'] }, LEARNERS).map((l) => l.id),
    ['user-1', 'user-2', 'user-3', 'user-7'],
  );
  assert.equal(exclusionPool({ ...EMPTY_AUDIENCE, cohorts: ['cohort-1'] }, LEARNERS).length, 0);
  assert.equal(exclusionPool({ ...EMPTY_AUDIENCE, designations: ['HR Manager'] }, LEARNERS).length, 8);
});

test('audience chips and size', () => {
  const a = { ...EMPTY_AUDIENCE, learners: ['user-1'], cohorts: ['cohort-1', 'cohort-2'], departments: ['Sales'] };
  assert.deepEqual(audienceChips(a), ['1 individual', '2 cohorts', '1 dept']);
  assert.equal(audienceSize(a, [], LEARNERS), 2);
  assert.equal(audienceSize({ ...EMPTY_AUDIENCE, all: true }, ['user-1'], LEARNERS), 7);
  assert.equal(audienceSize(EMPTY_AUDIENCE, [], LEARNERS), 0);
});

test('list helpers keep the source wording', () => {
  assert.equal(audienceLabel(SURVEYS[6]), '200+ Learners');
  assert.equal(audienceLabel(SURVEYS[3]), '42 Learners');
  assert.equal(audienceLabel(SURVEYS[2]), 'Not Set');
  assert.equal(responseRate(SURVEYS[0]), 58);
  assert.equal(responseRate(SURVEYS[2]), null);
  const copy = duplicateOf(SURVEYS[3], SURVEYS, '2026-12-21');
  assert.equal(copy.id, 10);
  assert.equal(copy.title, 'Post-Training Feedback (Copy)');
  assert.equal(copy.status, 'draft');
  assert.equal(copy.totalResponses, 0);
  assert.equal(copy.createdDate, '2026-12-21');
});

test('days until a due date', () => {
  assert.equal(daysUntil('2026-06-15', new Date('2026-06-12T00:00:00Z')), 3);
  assert.ok(daysUntil('2026-04-30', new Date('2026-05-02T00:00:00Z')) < 0);
});

test('responses CSV quotes every cell and names anonymous respondents by id', () => {
  const csv = responsesCsv(RESPONDENTS).split('\n');
  assert.equal(csv.length, 8);
  assert.match(csv[0], /^"Respondent","Date","What is your current job role\?"/);
  assert.match(csv[2], /^"ANON-0089",/);
  assert.equal(responsesCsv([]), '"Respondent","Date"');
  assert.match(responsesCsv([{ ...RESPONDENTS[0], respondentName: 'A "B"' }]), /"A ""B"""/);
});
