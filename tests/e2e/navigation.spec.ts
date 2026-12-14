import { expect, test } from '@playwright/test';
import { open } from './helpers';

const ROUTES: [string, RegExp][] = [
  ['/', /World Hierarchy Atlas/],
  ['/map/', /The pyramid, tier by tier/],
  ['/entities/', /Entities/],
  ['/categories/', /Category bands/],
  ['/categories/finance-central-banking/', /Finance and central banking/i],
  ['/entities/bank-for-international-settlements/', /Bank for International Settlements/],
  ['/connections/', /Connections/],
  ['/timeline/', /Timeline/],
  ['/sources/', /Sources/],
  ['/methodology/', /Methodology/],
  ['/about/', /About this atlas/],
  ['/print/', /Print and export/],
  ['/review/', /Coverage & review/],
];

for (const [path, heading] of ROUTES) {
  test(`renders ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const res = await open(page, path);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    await expect(page.locator('footer')).toContainText('© 2023 Dylan Louis Monroe');
    expect(errors).toEqual([]);
  });
}

test('primary navigation moves between sections', async ({ page }) => {
  await open(page, '/');
  const nav = page.getByRole('navigation', { name: 'Primary' });
  await nav.getByRole('link', { name: 'Timeline' }).click();
  await expect(page).toHaveURL(/\/timeline\/$/);
  await expect(nav.getByRole('link', { name: 'Timeline' })).toHaveAttribute('aria-current', 'page');
  await nav.getByRole('link', { name: 'Methodology' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Methodology');
});

test('skip link moves focus to the main content', async ({ page }) => {
  await open(page, '/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
});

test('unknown pages return the 404 page', async ({ page }) => {
  const res = await open(page, '/entities/not-a-real-record/');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
});

test('entity dossier separates claims, assessment and evidence', async ({ page }) => {
  await open(page, '/entities/freemasonry/');
  await expect(page.getByRole('region', { name: 'Source-map claim' })).toContainText('Not yet verified against the source map');
  await expect(page.getByRole('region', { name: 'Independent assessment' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Claimed by the source map or by third parties only' })).toBeVisible();
  await expect(page.locator('[data-edge-evidence="disputed"]').first()).toContainText('Knights Templar');
  // Every footnote marker resolves to a numbered source.
  const markers = await page.locator('sup.cite a').allTextContents();
  expect(markers.length).toBeGreaterThan(3);
  expect(markers.some((m) => m.includes('?'))).toBe(false);
  await page.locator('sup.cite a').first().click();
  await expect(page).toHaveURL(/#fn-/);
});

test('unresolved labels show their reason and candidate readings', async ({ page }) => {
  await open(page, '/entities/gfol/');
  await expect(page.getByText('“G.F.O.L.”', { exact: true })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Why this is unresolved' })).toContainText('None is asserted');
});
