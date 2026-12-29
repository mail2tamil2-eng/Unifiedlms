import assert from 'node:assert/strict';
import { test } from 'node:test';
import { memoryStore, moduleKey, readJSON, writeJSON } from './storage.ts';

test('moduleKey namespaces new keys', () => {
  assert.equal(moduleKey('ecommerce', 'cart'), 'axle.ecommerce.cart');
});

test('readJSON returns the fallback for missing or broken data', () => {
  const store = memoryStore({ broken: '{' });
  assert.deepEqual(readJSON('missing', [], store), []);
  assert.equal(readJSON('broken', 'fb', store), 'fb');
  assert.equal(store.getItem('broken'), null);
});

test('writeJSON reports a full or missing store instead of throwing', () => {
  const full = { ...memoryStore(), setItem: () => { throw new Error('QuotaExceededError'); } };
  assert.equal(writeJSON('k', 1, full), false);
  const ok = memoryStore();
  assert.equal(writeJSON('k', { a: 1 }, ok), true);
  assert.deepEqual(readJSON('k', null, ok), { a: 1 });
});
