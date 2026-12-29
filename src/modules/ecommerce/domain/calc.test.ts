import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

/** Runs the source module's FRD maths check (scripts/check-calc.ts) unchanged; it exits non-zero on any FAIL. */
test('E-Commerce pricing, coupon and GST maths match the FRD examples (check-calc)', () => {
  const script = fileURLToPath(new URL('../scripts/check-calc.ts', import.meta.url));
  const out = execFileSync(process.execPath, ['--experimental-strip-types', '--no-warnings', script], { encoding: 'utf8' });
  assert.doesNotMatch(out, /FAIL/);
  assert.match(out, /PASS/);
});
