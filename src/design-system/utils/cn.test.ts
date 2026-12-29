import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cn } from './cn.ts';

test('token colours merge like Tailwind colours and keep font sizes', () => {
  assert.equal(cn('text-[13px] text-fg-muted'), 'text-[13px] text-fg-muted');
  assert.equal(cn('text-fg', 'text-primary'), 'text-primary');
  assert.equal(cn('bg-primary', 'bg-primary-soft'), 'bg-primary-soft');
  assert.equal(cn('border border-border-field', 'border-danger'), 'border border-danger');
});

test('shadow tokens override other shadows', () => {
  assert.equal(cn('shadow-sm', 'shadow-focus'), 'shadow-focus');
  assert.equal(cn('shadow-focus', 'shadow-tooltip'), 'shadow-tooltip');
  assert.equal(cn('focus:shadow-focus', 'shadow-sm'), 'focus:shadow-focus shadow-sm');
});
