import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ModuleContract } from '../platform/module-contract.ts';
import { activeNavId, buildNav } from './nav.ts';

const modules: ModuleContract[] = [
  {
    id: 'surveys-admin', title: 'Surveys', basePath: '/admin/surveys', roles: ['site_admin', 'tenant_admin'], routes: [],
    nav: [{ id: 'list', label: 'Surveys', path: '/admin/surveys', group: 'Content' }],
  },
  {
    id: 'ecommerce', title: 'Store', basePath: '/store', roles: ['learner', 'tenant_admin'], routes: [],
    nav: [
      { id: 'courses', label: 'Courses', path: '/store/courses', group: 'Business' },
      { id: 'orders', label: 'Orders', path: '/store/orders', group: 'Business', roles: ['learner'] },
    ],
  },
];

test('home is always first; modules and entries are filtered by role', () => {
  assert.deepEqual(
    buildNav(modules, 'tenant_admin').map((g) => [g.title, g.items.map((i) => i.id)]),
    [[undefined, ['home']], ['Content', ['surveys-admin:list']], ['Business', ['ecommerce:courses']]],
  );
  assert.deepEqual(buildNav(modules, 'learner').flatMap((g) => g.items.map((i) => i.id)), ['home', 'ecommerce:courses', 'ecommerce:orders']);
  assert.deepEqual(buildNav(modules, 'trainer').flatMap((g) => g.items.map((i) => i.id)), ['home']);
});

test('the deepest matching entry is active, and home only on /', () => {
  const nav = buildNav(modules, 'learner');
  assert.equal(activeNavId(nav, '/'), 'home');
  assert.equal(activeNavId(nav, '/store/orders/42'), 'ecommerce:orders');
  assert.equal(activeNavId(nav, '/store/courses'), 'ecommerce:courses');
  assert.equal(activeNavId(nav, '/store/coursesX'), undefined);
  assert.equal(activeNavId(nav, '/profile'), undefined);
});

test('a module that is Home for the role becomes the Home entry and stays active on its pages', () => {
  const withHome: ModuleContract[] = [
    ...modules,
    { id: 'dashboards', title: 'Dashboards', basePath: '/dashboard', roles: ['learner', 'trainer'], routes: [], nav: [], homeFor: ['learner'] },
  ];
  const nav = buildNav(withHome, 'learner');
  assert.equal(nav[0]!.items[0]!.path, '/dashboard');
  assert.equal(activeNavId(nav, '/dashboard/my-skills'), 'home');
  // Trainer can open the module but it is not their Home.
  assert.equal(buildNav(withHome, 'trainer')[0]!.items[0]!.path, '/');
});

test('a Home module keeps its own entries, and the deeper entry wins on their pages (D-31)', () => {
  const authoring: ModuleContract = {
    id: 'authoring', title: 'Authoring', basePath: '/authoring', roles: ['course_creator'], routes: [], homeFor: ['course_creator'],
    nav: [{ id: 'courses', label: 'Course Authoring', path: '/authoring/courses', group: 'Content Authoring' }],
  };
  const nav = buildNav([authoring], 'course_creator');
  assert.deepEqual(nav.flatMap((g) => g.items.map((i) => i.path)), ['/authoring', '/authoring/courses']);
  assert.equal(activeNavId(nav, '/authoring'), 'home');
  assert.equal(activeNavId(nav, '/authoring/courses/7/edit'), 'authoring:courses');
  assert.equal(activeNavId(nav, '/authoring/ai-quiz-generator'), 'home');
});
