import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { expect, test } from '@playwright/test';

/** Phase 2 exit criterion: every story has zero WCAG 2.2 AA axe violations. */
const require = createRequire(import.meta.url);
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const index = JSON.parse(readFileSync('storybook-static/index.json', 'utf8')) as {
  entries: Record<string, { id: string; title: string; name: string; type: string }>;
};
const stories = Object.values(index.entries).filter((e) => e.type === 'story');

test('the Storybook index has stories', () => {
  expect(stories.length).toBeGreaterThan(0);
});

for (const story of stories) {
  test(`${story.title} › ${story.name}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' }); // check the settled state, not an entrance animation
    await page.goto(`/iframe.html?id=${story.id}&viewMode=story`);
    // Stories that render only a portal (open modals) leave #storybook-root empty.
    await page.waitForFunction(
      () => (document.querySelector('#storybook-root')?.childElementCount ?? 0) > 0 || document.querySelector('[role="dialog"], [role="alertdialog"]'),
    );
    // Check the settled state, not a frame of an enter transition (e.g. toasts fading in).
    await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; animation-delay: 0s !important; }' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(100);
    await page.addScriptTag({ content: axeSource });
    const result = await page.evaluate(async () => {
      const options = { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } };
      // Storybook's a11y addon may be running axe in this frame too; axe allows one run at a time.
      for (let attempt = 0; ; attempt++) {
        try {
          // @ts-expect-error axe is injected above
          return await window.axe.run(document, options);
        } catch (error) {
          if (attempt > 50 || !String(error).includes('already running')) throw error;
          await new Promise((r) => setTimeout(r, 100));
        }
      }
    });
    const violations = result.violations.map((v: { id: string; nodes: { target: string[]; failureSummary: string }[] }) => ({
      id: v.id,
      nodes: v.nodes.map((n) => `${n.target.join(' ')} — ${n.failureSummary}`),
    }));
    expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
  });
}
