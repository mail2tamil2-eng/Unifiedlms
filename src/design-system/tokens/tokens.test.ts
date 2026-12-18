import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { brand, color, contrast, contrastPairs, forbiddenPairs, shadow } from './tokens.ts';

const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');
const cssVars = new Map([...css.matchAll(/--([a-z0-9-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));

test('every colour token in tokens.ts matches tokens.css', () => {
  for (const [name, value] of Object.entries(color)) assert.equal(cssVars.get(`color-${name}`), value, name);
  for (const [scale, steps] of Object.entries(brand))
    for (const [step, value] of Object.entries(steps)) assert.equal(cssVars.get(`color-brand-${scale}-${step}`), value, `${scale}-${step}`);
  for (const [name, value] of Object.entries(shadow)) assert.equal(cssVars.get(`shadow-${name}`), value, name);
});

test('tokens.css defines nothing that tokens.ts lacks', () => {
  const known = new Set([
    'font-sans',
    ...Object.keys(color).map((k) => `color-${k}`),
    ...Object.entries(brand).flatMap(([s, steps]) => Object.keys(steps).map((k) => `color-brand-${s}-${k}`)),
    ...Object.keys(shadow).map((k) => `shadow-${k}`),
  ]);
  for (const name of cssVars.keys()) assert.ok(known.has(name), `--${name} missing from tokens.ts`);
});

test('approved pairs meet WCAG 2.2 AA', () => {
  for (const p of contrastPairs) {
    const ratio = contrast(p.fg, p.bg);
    assert.ok(ratio >= p.min, `${p.use}: ${ratio.toFixed(2)}:1 < ${p.min}:1`);
  }
});

test('forbidden pairs really fail 4.5:1 (so the warning stays true)', () => {
  for (const p of forbiddenPairs) assert.ok(contrast(p.fg, p.bg) < 4.5, p.use);
});
