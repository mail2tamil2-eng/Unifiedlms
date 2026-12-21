import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { expect, test, type Page } from '@playwright/test';
import { asDemoRole, trackErrors } from './helpers.ts';

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

async function axeViolations(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.addScriptTag({ content: axeSource });
  const result = await page.evaluate(async () => {
    // @ts-expect-error injected above
    return window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
  });
  return result.violations.map((v: { id: string; nodes: { target: string[] }[] }) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

test.describe('Learner: My Surveys', () => {
  test.beforeEach(async ({ page }) => asDemoRole(page, 'learner'));

  test('lists the assigned surveys with counts and filters', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/surveys');
    await expect(page.getByRole('heading', { name: 'My Surveys', level: 1 })).toBeVisible();
    const list = page.getByRole('list', { name: 'Surveys' });
    await expect(list.getByRole('listitem')).toHaveCount(6);
    await page.getByRole('button', { name: 'Completed', exact: true }).click();
    await expect(list.getByRole('listitem')).toHaveCount(1);
    await expect(page.getByRole('link', { name: 'View My Response: Post-Training Feedback' })).toBeVisible();
    await page.getByRole('button', { name: 'All', exact: true }).click();
    await page.getByRole('searchbox', { name: 'Search surveys' }).fill('zzz');
    await expect(page.getByText('No results found')).toBeVisible();
    await page.getByRole('button', { name: 'Clear filters' }).click();
    await expect(list.getByRole('listitem')).toHaveCount(6);
    errors.expectNone();
  });

  test('take: required check, draft, submit, then view the response', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/surveys');
    await page.getByRole('link', { name: 'Start Survey: Workplace Wellbeing Pulse' }).click();
    await expect(page).toHaveURL(/\/surveys\/6\/take$/);

    await page.getByRole('button', { name: 'Submit Survey' }).click();
    await expect(page.getByText('Please answer all required questions (5 remaining)')).toBeVisible();
    await expect(page.getByRole('alert').filter({ hasText: 'This question is required' })).toHaveCount(5);

    await page.getByRole('radio', { name: 'Design' }).check();
    await page.getByRole('button', { name: 'Save Draft' }).click();
    await expect(page.getByText('Progress saved as draft')).toBeVisible();
    await page.goto('/surveys');
    await expect(page.getByRole('link', { name: 'Continue Survey: Workplace Wellbeing Pulse' })).toBeVisible();
    await page.getByRole('link', { name: 'Continue Survey: Workplace Wellbeing Pulse' }).click();
    await expect(page.getByRole('radio', { name: 'Design' })).toBeChecked();

    await page.getByRole('checkbox', { name: 'React' }).check();
    await page.getByRole('radio', { name: '4 of 5' }).focus();
    await page.keyboard.press('Space');
    await expect(page.getByRole('radio', { name: '4 of 5' })).toBeChecked();
    await page.getByRole('combobox', { name: 'Preferred training format' }).selectOption('Mentorship Program');
    await page.getByRole('textbox', { name: /What specific topics/ }).fill('Testing');
    await expect(page.getByText('3 questions remaining')).toBeVisible();
    await page.getByText('Show my name with this response').click();
    await expect(page.getByRole('checkbox', { name: 'Show my name with this response' })).toBeChecked();
    await page.getByRole('button', { name: 'Submit Survey' }).click();
    await expect(page.getByText('Survey submitted successfully!')).toBeVisible();
    await expect(page).toHaveURL(/\/surveys$/);

    await page.getByRole('link', { name: 'View My Response: Workplace Wellbeing Pulse' }).click();
    await expect(page).toHaveURL(/\/surveys\/6\/response$/);
    await expect(page.getByText('Submitted with your name')).toBeVisible();
    await expect(page.getByText('5 / 8')).toBeVisible();
    await expect(page.getByText('Mentorship Program')).toBeVisible();
    errors.expectNone();
  });

  test('clear all asks first', async ({ page }) => {
    await page.goto('/surveys/1/take');
    await page.getByRole('button', { name: 'Clear All' }).click();
    await expect(page.getByText('No responses to clear')).toBeVisible();
    await page.getByRole('radio', { name: 'Sales' }).check();
    await page.getByRole('button', { name: 'Clear All' }).click();
    const dialog = page.getByRole('dialog', { name: 'Clear all responses?' });
    await dialog.getByRole('button', { name: 'Clear All' }).click();
    await expect(page.getByRole('radio', { name: 'Sales' })).not.toBeChecked();
  });

  test('the sample response, Export PDF prints', async ({ page }) => {
    await page.goto('/surveys/4/response');
    await expect(page.getByRole('heading', { name: 'Post-Training Feedback', level: 1 })).toBeVisible();
    await expect(page.getByText('12 minutes')).toBeVisible();
    await page.evaluate(() => { (window as unknown as { printed: boolean }).printed = false; window.print = () => { (window as unknown as { printed: boolean }).printed = true; }; });
    await page.getByRole('button', { name: 'Export PDF' }).click();
    expect(await page.evaluate(() => (window as unknown as { printed: boolean }).printed)).toBe(true);
  });

  for (const path of ['/surveys', '/surveys/1/take', '/surveys/4/response']) {
    test(`${path} has no axe violations`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      expect(await axeViolations(page)).toEqual([]);
    });
  }

  test('expired and unknown surveys cannot be taken', async ({ page }) => {
    await page.goto('/surveys/5/take');
    await expect(page.getByText('This survey has expired')).toBeVisible();
    await page.goto('/surveys/99/take');
    await expect(page.getByText('Survey not found')).toBeVisible();
    await page.goto('/surveys/4/take');
    await expect(page).toHaveURL(/\/surveys\/4\/response$/);
  });
});

test('My Surveys is for learners only', async ({ page }) => {
  await asDemoRole(page, 'tenant_admin');
  await page.goto('/surveys');
  await expect(page).toHaveURL(/\/dashboard$/);
});

test.describe('Org Admin: Survey Management', () => {
  test.beforeEach(async ({ page }) => asDemoRole(page, 'tenant_admin'));

  test('lists, filters, duplicates and deletes surveys', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/admin/surveys');
    await expect(page.getByRole('heading', { name: 'Survey Management', level: 1 })).toBeVisible();
    const list = page.getByRole('list', { name: 'Surveys' });
    await expect(list.getByRole('listitem')).toHaveCount(5);
    await expect(page.getByText('Showing 1 to 5 of 8 surveys')).toBeVisible();

    await page.getByLabel('Status').selectOption('closed');
    await expect(list.getByRole('listitem')).toHaveCount(2);
    await page.getByLabel('Status').selectOption('all');
    await page.getByRole('searchbox', { name: 'Search surveys' }).fill('onboarding');
    await expect(list.getByRole('listitem')).toHaveCount(1);

    await page.getByRole('button', { name: 'Duplicate Onboarding Experience Survey' }).click();
    await expect(page.getByText('Survey duplicated successfully')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Onboarding Experience Survey (Copy)' })).toBeVisible();

    await page.getByRole('button', { name: 'Delete Onboarding Experience Survey (Copy)' }).click();
    await page.getByRole('dialog', { name: 'Delete survey?' }).getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByText('Survey deleted successfully')).toBeVisible();
    await expect(list.getByRole('listitem')).toHaveCount(1);

    await page.reload();
    await page.getByRole('searchbox', { name: 'Search surveys' }).fill('onboarding');
    await expect(list.getByRole('listitem')).toHaveCount(1);
    errors.expectNone();
  });

  test('templates tab', async ({ page }) => {
    await page.goto('/admin/surveys');
    await page.getByRole('tab', { name: /Templates/ }).click();
    await expect(page).toHaveURL(/view=templates/);
    await expect(page.getByRole('heading', { name: 'Default Training Need Analysis Template' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Use Template: Default Training Need Analysis Template' })).toBeVisible();
  });

  test('details show the chosen survey; both exports download the CSV', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/admin/surveys');
    await page.getByRole('link', { name: 'Post-Training Feedback' }).click();
    await expect(page).toHaveURL(/\/admin\/surveys\/4$/);
    await expect(page.getByRole('heading', { name: 'Post-Training Feedback', level: 1 })).toBeVisible();
    await expect(page.getByText('100%')).toBeVisible();
    await expect(page.getByRole('heading', { name: '1. Which area do you feel you need the most training in?' })).toBeVisible();

    const [exported] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export Results' }).click()]);
    expect(exported.suggestedFilename()).toBe('Post-Training_Feedback_responses.csv');
    await expect(page.getByText('Exported successfully')).toBeVisible();

    await page.getByRole('tab', { name: 'Individual Responses' }).click();
    await expect(page.getByText('Showing 1 to 5 of 7 responses')).toBeVisible();
    await page.getByRole('searchbox', { name: 'Search respondent' }).fill('anon');
    await expect(page.getByText('ANON-0089')).toBeVisible();
    await expect(page.getByText('Sarah Johnson')).toHaveCount(0);
    const [csv] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download CSV' }).click()]);
    const text = await (await import('node:fs/promises')).readFile(await csv.path(), 'utf8');
    expect(text.split('\n')).toHaveLength(4);
    errors.expectNone();
  });

  test('a survey without responses says so', async ({ page }) => {
    await page.goto('/admin/surveys/2');
    await expect(page.getByRole('heading', { name: 'Technical Skills Assessment', level: 1 })).toBeVisible();
    await expect(page.getByText('No responses yet')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Export Results' })).toBeDisabled();
  });

  test('builder: settings checks, audience with an exclusion, questions, schedule', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/admin/surveys');
    await page.getByRole('button', { name: 'Create Survey' }).click();
    await expect(page).toHaveURL(/\/admin\/surveys\/new$/);
    await expect(page.getByRole('heading', { name: 'Create New Survey', level: 1 })).toBeVisible();

    await page.getByRole('button', { name: 'Next: Add Questions' }).click();
    await expect(page.getByText('Survey title is required')).toBeVisible();
    await expect(page.getByText('Start date is required')).toBeVisible();
    await expect(page.getByLabel(/Survey Title/)).toBeFocused();

    await page.getByLabel(/Survey Title/).fill('Engineering Pulse');
    await page.getByLabel(/Start Date & Time/).fill('2030-03-10');
    await page.getByLabel(/End Date & Time/).fill('2030-03-01');
    await page.getByRole('button', { name: 'Next: Add Questions' }).click();
    await expect(page.getByText('End date must be after start date')).toBeVisible();
    await page.getByLabel(/End Date & Time/).fill('2030-03-20');

    await page.getByRole('tab', { name: /Department/ }).click();
    await page.getByRole('group', { name: 'Select Departments' }).getByLabel('Engineering').check();
    await expect(page.getByText('1 dept')).toBeVisible();
    await page.getByRole('button', { name: /Select learners to exclude/ }).click();
    await page.getByRole('searchbox', { name: 'Search learners to exclude' }).fill('sarah');
    await expect(page.getByText('This person is not in the selected target audience')).toBeVisible();
    await page.getByRole('searchbox', { name: 'Search learners to exclude' }).fill('michael');
    await page.getByRole('group', { name: 'Learners to exclude' }).getByLabel(/Michael Chen/).check();
    await expect(page.getByText('1 learner(s) will not receive this survey')).toBeVisible();

    await page.getByRole('button', { name: 'Next: Add Questions' }).click();
    await expect(page.getByText('Step 2 of 2 · Questions')).toBeVisible();
    await expect(page.getByText('No questions yet')).toBeVisible();
    await page.getByRole('button', { name: 'Schedule Survey' }).click();
    await expect(page.getByText('Please add at least one question')).toBeVisible();

    for (const type of ['Multiple Choice (Single)', 'Rating Scale']) {
      await page.getByRole('button', { name: 'Add Question' }).click();
      await page.getByRole('menuitem', { name: 'Add Question' }).click();
      await page.getByRole('dialog', { name: 'Choose Question Type' }).getByRole('button', { name: type }).click();
    }
    await expect(page.getByLabel('Question 2 title')).toBeVisible();
    await page.getByLabel('Question 1 title').fill('How would you rate this sprint?');
    await page.getByLabel('Question 2 title').fill('Which area needs most help?');
    await page.getByRole('textbox', { name: 'Option 1', exact: true }).fill('Testing');
    await page.getByRole('textbox', { name: 'Option 2', exact: true }).fill('Reviews');
    await page.getByRole('button', { name: 'Add Option' }).click();
    await page.getByRole('textbox', { name: 'Option 3', exact: true }).fill('Planning');
    await page.getByRole('button', { name: 'Delete option 3' }).click();
    await expect(page.getByRole('textbox', { name: 'Option 3', exact: true })).toHaveCount(0);

    await page.getByRole('button', { name: 'Schedule Survey' }).click();
    await expect(page.getByText('Survey scheduled successfully!')).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/surveys$/);
    const item = page.getByRole('list', { name: 'Surveys' }).getByRole('listitem').first();
    await expect(item.getByRole('link', { name: 'Engineering Pulse' })).toBeVisible();
    await expect(item.getByText('2 Learners')).toBeVisible();

    await page.reload();
    await page.getByRole('button', { name: 'Edit Engineering Pulse' }).click();
    await expect(page.getByLabel(/Survey Title/)).toHaveValue('Engineering Pulse');
    await expect(page.getByText('1 learner(s) excluded')).toBeVisible();
    await page.getByRole('button', { name: 'Next: Add Questions' }).click();
    await expect(page.getByLabel('Question 2 title')).toHaveValue('Which area needs most help?');
    errors.expectNone();
  });

  test('builder: a draft needs only a title', async ({ page }) => {
    await page.goto('/admin/surveys/new');
    await page.getByRole('button', { name: 'Save as Draft' }).click();
    await expect(page.getByText('Survey title is required')).toBeVisible();
    await page.getByLabel(/Survey Title/).fill('Quick draft');
    await page.getByRole('button', { name: 'Save as Draft' }).click();
    await expect(page.getByText('Survey saved as draft')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Quick draft' })).toBeVisible();
  });

  test('builder: edit loads survey 1 with its questions', async ({ page }) => {
    await page.goto('/admin/surveys/1/edit');
    await expect(page.getByRole('heading', { name: 'Edit Survey', level: 1 })).toBeVisible();
    await expect(page.getByLabel(/Survey Title/)).not.toHaveValue('');
    await expect(page.getByRole('tab', { name: 'All Learners' })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('button', { name: 'Deselect All Learners' })).toBeVisible();
    await page.getByRole('button', { name: 'Next: Add Questions' }).click();
    await expect(page.getByLabel('Question 8 title')).toBeVisible();
  });

  test('builder: Use Template, load a template, save as template', async ({ page }) => {
    await page.goto('/admin/surveys?view=templates');
    await page.getByRole('button', { name: 'Use Template: Default Training Need Analysis Template' }).click();
    await expect(page).toHaveURL(/\/admin\/surveys\/new\?template=/);
    await expect(page.getByText(/Started from the template/)).toBeVisible();
    await page.getByLabel(/Survey Title/).fill('My TNA copy');
    await page.getByLabel(/Start Date & Time/).fill('2030-01-01');
    await page.getByLabel(/End Date & Time/).fill('2030-02-01');
    await page.getByRole('button', { name: 'Next: Add Questions' }).click();
    await expect(page.getByLabel('Question 8 title')).toBeVisible();

    await page.getByRole('button', { name: 'Add Question' }).click();
    await page.getByRole('menuitem', { name: 'Select from Template' }).click();
    await page.getByRole('dialog', { name: 'Select a Template' }).getByRole('button').filter({ hasText: /feedback/i }).first().click();
    await expect(page.getByText(/loaded$/)).toBeVisible();
    await expect(page.getByLabel('Question 8 title')).toHaveCount(0);

    await page.getByText('Save as template', { exact: true }).click();
    await page.getByRole('button', { name: 'Save as Draft' }).click();
    await expect(page.getByText('Also saved to Templates.')).toBeVisible();
    await page.getByRole('tab', { name: /Templates/ }).click();
    await expect(page.getByRole('button', { name: /^Use Template: / })).toHaveCount(2);
    await expect(page.getByRole('button', { name: 'Use Template: Post-Training Feedback' })).toBeVisible();
  });

  test('builder: an unknown survey cannot be edited', async ({ page }) => {
    await page.goto('/admin/surveys/999/edit');
    await expect(page.getByText('Survey not found')).toBeVisible();
  });

  for (const path of ['/admin/surveys', '/admin/surveys/1', '/admin/surveys/new', '/admin/surveys/1/edit']) {
    test(`${path} has no axe violations`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      expect(await axeViolations(page)).toEqual([]);
    });
  }
});

test('learners cannot open Survey Management', async ({ page }) => {
  await asDemoRole(page, 'learner');
  await page.goto('/admin/surveys');
  await expect(page).toHaveURL(/\/dashboard$/);
});
