import assert from 'node:assert/strict';
import { test } from 'node:test';
import { memoryStore } from '../storage.ts';
import { MOCK_ACCOUNTS } from './mock-users.ts';
import {
  DEMO_ROLE_KEY,
  SESSION_KEY,
  authenticate,
  clearSession,
  decideAccess,
  effectiveRole,
  loadDemoRole,
  loadUser,
  safeReturnPath,
  saveDemoRole,
  saveUser,
} from './session.ts';

test('every existing mock account signs in with its own role', () => {
  for (const a of MOCK_ACCOUNTS) {
    const role = a.user.role as 'site_admin' | 'course_creator';
    assert.deepEqual(authenticate(a.email, a.password, role), a.user, a.email);
  }
});

test('sign-in fails on wrong password or wrong role, like the source login', () => {
  assert.equal(authenticate('admin@lms.com', 'nope', 'site_admin'), null);
  assert.equal(authenticate('admin@lms.com', 'admin123', 'course_creator'), null);
  assert.equal(authenticate('creator@acme.com', 'creator123', 'site_admin'), null);
  assert.equal(authenticate('CREATOR@acme.com', 'creator123', 'course_creator'), null);
});

test('the saved user uses the existing lms_user key and shape', () => {
  const store = memoryStore();
  const user = authenticate('creator@techco.com', 'creator123', 'course_creator')!;
  saveUser(user, store);
  assert.equal(SESSION_KEY, 'lms_user');
  assert.deepEqual(JSON.parse(store.getItem('lms_user')!), user);
  assert.deepEqual(loadUser(store), user);
});

test('a session saved by a source module is restored', () => {
  const legacy = '{"id":"admin-1","email":"admin@lms.com","name":"Site Administrator","role":"site_admin"}';
  assert.equal(loadUser(memoryStore({ lms_user: legacy }))?.role, 'site_admin');
});

test('invalid or unknown saved sessions are cleared', () => {
  for (const raw of ['{not json', '{"id":"x","email":"e","name":"n","role":"wizard"}', '42']) {
    const store = memoryStore({ lms_user: raw });
    assert.equal(loadUser(store), null, raw);
    assert.equal(store.getItem('lms_user'), null, raw);
  }
});

test('demo role overrides the account role and is cleared on sign-out', () => {
  const store = memoryStore();
  const user = authenticate('admin@lms.com', 'admin123', 'site_admin')!;
  saveUser(user, store);
  assert.equal(effectiveRole(user, loadDemoRole(store)), 'site_admin');
  saveDemoRole('credit_manager', store);
  assert.equal(DEMO_ROLE_KEY, 'axle.platform.demo-role');
  assert.equal(effectiveRole(user, loadDemoRole(store)), 'credit_manager');
  clearSession(store);
  assert.equal(loadUser(store), null);
  assert.equal(loadDemoRole(store), null);
});

test('route guard: login when signed out, home when the role is not allowed', () => {
  assert.deepEqual(decideAccess(null), { kind: 'login' });
  assert.deepEqual(decideAccess(null, ['learner']), { kind: 'login' });
  assert.deepEqual(decideAccess('learner'), { kind: 'allow' });
  assert.deepEqual(decideAccess('learner', ['learner', 'trainer']), { kind: 'allow' });
  assert.deepEqual(decideAccess('course_creator', ['site_admin']), { kind: 'redirect', to: '/' });
});

test('post-login return path only accepts same-app paths', () => {
  assert.equal(safeReturnPath('/admin/surveys?x=1'), '/admin/surveys?x=1');
  for (const bad of ['//evil.example', 'https://evil.example', '/login', undefined, 3]) assert.equal(safeReturnPath(bad), '/');
});
