import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { open } from './helpers';

test('mobile menu opens and navigates', async ({ page }) => {
  await open(page, '/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  const nav = page.locator('#mobile-nav');
  await expect(nav).toBeVisible();
  await nav.getByRole('link', { name: 'Sources' }).click();
  await expect(page).toHaveURL(/\/sources\/$/);
  await expect(nav).toBeHidden();
});

test('map uses a tier accordion with a searchable list on small screens', async ({ page }) => {
  await open(page, '/map/');
  await expect(page.getByTestId('tier-silver')).toBeHidden();
  const acc = page.getByTestId('mobile-tiers');
  await expect(acc).toBeVisible();
  await acc.getByPlaceholder('Filter by name or alias').fill('Bilderberg');
  await expect(acc.getByRole('link', { name: 'Bilderberg Meetings' })).toBeVisible();
  await acc.getByRole('link', { name: 'Bilderberg Meetings' }).click();
  await expect(page).toHaveURL(/bilderberg-meetings/);
});

test('connections are a searchable list instead of a graph', async ({ page }) => {
  await open(page, '/connections/');
  await expect(page.getByTestId('graph')).toBeHidden();
  const list = page.getByTestId('connections-list');
  await expect(list).toBeVisible();
  await list.getByPlaceholder('Filter relationships by name').fill('Federal Reserve');
  await expect(list.locator('li').first()).toContainText('Federal Reserve');
});

test('entity filters collapse into a disclosure', async ({ page }) => {
  await open(page, '/entities/');
  const toggle = page.getByTestId('filters-toggle');
  await expect(page.getByTestId('filter-statuses-disputed')).toBeHidden();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.getByTestId('filter-statuses-disputed').check();
  await expect(toggle).toContainText('(1 active)');
  await expect(page.getByTestId('result-count')).not.toContainText('165 of 165');
});

test('no horizontal overflow on key pages', async ({ page }) => {
  for (const path of ['/', '/map/', '/entities/', '/entities/holy-see/', '/connections/', '/timeline/', '/review/']) {
    await open(page, path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, path).toBeLessThanOrEqual(1);
  }
});

for (const path of ['/', '/map/', '/entities/', '/connections/', '/entities/council-of-13/']) {
  test(`no WCAG 2.x A/AA violations on small screens: ${path}`, async ({ page }) => {
    await open(page, path);
    if (path === '/entities/') await page.getByTestId('filters-toggle').click();
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} × ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
  });
}
