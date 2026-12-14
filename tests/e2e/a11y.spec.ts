import { expect, test } from '@playwright/test';
import { open } from './helpers';
import AxeBuilder from '@axe-core/playwright';

const PAGES = [
  '/',
  '/map/?tier=silver',
  '/entities/',
  '/entities/freemasonry/',
  '/entities/mothers-of-darkness/',
  '/categories/',
  '/categories/think-tanks/',
  '/connections/',
  '/timeline/',
  '/sources/',
  '/methodology/',
  '/about/',
  '/print/',
  '/print/entities/holy-see/',
  '/review/',
];

for (const path of PAGES) {
  test(`no WCAG 2.x A/AA violations on ${path}`, async ({ page }) => {
    await open(page, path);
    await page.waitForLoadState('networkidle');
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    const summary = results.violations.map((v) => `${v.id}: ${v.nodes.length} × ${v.nodes[0]?.target.join(' ')} — ${v.help}`);
    expect(summary).toEqual([]);
  });
}

test('search dialog is accessible when open', async ({ page }) => {
  await open(page, '/');
  await page.getByTestId('open-search').click();
  await page.getByTestId('search-input').fill('bank');
  await expect(page.getByRole('option').first()).toBeVisible();
  const results = await new AxeBuilder({ page }).include('dialog').withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);
});

test('reduced motion is respected', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, '/entities/freemasonry/#sources');
  const duration = await page.evaluate(() => getComputedStyle(document.querySelector('#sources')!).animationDuration);
  expect(['0s', '1e-06s', '0.001ms', '1e-6s']).toContain(duration);
});
