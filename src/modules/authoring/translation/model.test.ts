import { test } from 'node:test';
import assert from 'node:assert/strict';
import { playerHtml, type CourseDocument } from './model.ts';

const doc = (settings: Record<string, unknown>): CourseDocument => ({ title: 'Course', sections: [], settings });
const PNG = 'data:image/png;base64,iVBORw0KGgo=';

test('the SCORM player page uses the uploaded favicon (code.zip Layout & Branding, Phase 7b)', () => {
  assert.match(playerHtml(doc({ faviconData: PNG }), 'en'), new RegExp(`<link rel="icon" href="${PNG.replace(/[+/]/g, '\\$&')}">`));
});

test('the player page has no favicon link without one, or for anything but an image data URL', () => {
  assert.doesNotMatch(playerHtml(doc({}), 'en'), /rel="icon"/);
  assert.doesNotMatch(playerHtml(doc({ faviconData: 'https://example.com/x.png' }), 'en'), /rel="icon"/);
  assert.doesNotMatch(playerHtml(doc({ faviconData: 'data:text/html;base64,PHNjcmlwdD4=' }), 'en'), /rel="icon"/);
});
