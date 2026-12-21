import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateModules, type ModuleContract } from './module-contract.ts';

const mod = (id: string, basePath: string, navPaths: string[] = []): ModuleContract => ({
  id,
  title: id,
  basePath,
  roles: ['learner'],
  routes: [],
  nav: navPaths.map((path, i) => ({ id: `${id}-${i}`, label: path, path })),
});

test('accepts distinct, non-overlapping modules', () => {
  assert.doesNotThrow(() =>
    validateModules([mod('surveys', '/surveys', ['/surveys']), mod('commerce', '/admin/commerce', ['/admin/commerce/orders'])]),
  );
});

test('rejects duplicate ids', () => {
  assert.throws(() => validateModules([mod('a', '/a'), mod('a', '/b')]), /Duplicate module id/);
});

test('rejects malformed base paths', () => {
  assert.throws(() => validateModules([mod('a', 'a')]), /must start with/);
  assert.throws(() => validateModules([mod('a', '/')]), /must start with/);
  assert.throws(() => validateModules([mod('a', '/a/')]), /must start with/);
});

test('rejects identical or nested base paths (route collisions)', () => {
  assert.throws(() => validateModules([mod('a', '/admin'), mod('b', '/admin')]), /overlap/);
  assert.throws(() => validateModules([mod('site', '/admin'), mod('surveys', '/admin/surveys')]), /overlap/);
});

test('allows sibling prefixes that only share leading characters', () => {
  assert.doesNotThrow(() => validateModules([mod('a', '/admin/survey'), mod('b', '/admin/surveys')]));
});

test('rejects nav entries outside the module base path', () => {
  assert.throws(() => validateModules([mod('a', '/surveys', ['/admin/surveys'])]), /outside/);
});

test('rejects two modules that are Home for the same role, or Home for a role that cannot open them', () => {
  assert.throws(() => validateModules([{ ...mod('a', '/a'), homeFor: ['learner'] }, { ...mod('b', '/b'), homeFor: ['learner'] }]), /both Home for "learner"/);
  assert.throws(() => validateModules([{ ...mod('a', '/a'), homeFor: ['trainer'] }]), /cannot open the module/);
});

test('rejects base paths the app reserves (login, profile)', () => {
  assert.throws(() => validateModules([mod('a', '/profile')]), /reserved/);
  assert.throws(() => validateModules([mod('a', '/login/sso')]), /reserved/);
  assert.doesNotThrow(() => validateModules([mod('a', '/profiles')]));
});
