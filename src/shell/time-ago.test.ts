import assert from 'node:assert/strict';
import { test } from 'node:test';
import { timeAgo } from './time-ago.ts';

test('timeAgo uses the source wording', () => {
  const now = new Date(2026, 2, 4, 10, 36, 5);
  assert.equal(timeAgo(new Date(2026, 2, 4, 10, 36), now), '5 secs ago');
  assert.equal(timeAgo(new Date(2026, 2, 4, 10, 6), now), '30 mins ago');
  assert.equal(timeAgo(new Date(2026, 2, 4, 7, 36), now), '3 hours ago');
  assert.equal(timeAgo(new Date(2025, 1, 13, 12, 33), new Date(2026, 2, 3, 12, 33)), '1 year 18 days ago');
  assert.equal(timeAgo(new Date(2024, 2, 4), new Date(2026, 2, 4, 12)), '2 years ago');
  assert.equal(timeAgo(new Date(2026, 1, 3), new Date(2026, 2, 4, 12)), '29 days ago');
});
