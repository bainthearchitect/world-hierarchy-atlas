import { expect, test } from '@playwright/test';
import { open } from './helpers';

const relCount = async (page: import('@playwright/test').Page) => Number((await page.getByTestId('graph-summary').textContent())!.match(/and (\d+) relationships/)![1]);

test('graph renders nodes and edges', async ({ page }) => {
  await open(page, '/connections/');
  await expect(page.locator('.react-flow__node').first()).toBeVisible();
  expect(await page.locator('.react-flow__edge').count()).toBeGreaterThan(20);
});

test('evidence-class toggles change what is drawn', async ({ page }) => {
  await open(page, '/connections/');
  const all = await relCount(page);
  await page.getByTestId('edge-toggle-documented').uncheck();
  const fewer = await relCount(page);
  expect(fewer).toBeLessThan(all);
  await page.getByTestId('edge-toggle-scholarly').uncheck();
  await page.getByTestId('edge-toggle-source-map').uncheck();
  await page.getByTestId('edge-toggle-disputed').uncheck();
  await expect(page.getByTestId('graph-summary')).toContainText('and 0 relationships');
});

test('degree toggle reveals Scottish Rite degrees', async ({ page }) => {
  await open(page, '/connections/');
  await expect(page.locator('.react-flow__node[data-id="scottish-rite-33"]')).toHaveCount(0);
  await page.getByTestId('toggle-degrees').check();
  await expect(page.locator('.react-flow__node[data-id="scottish-rite-33"]')).toHaveCount(1);
});

test('"Why is this connected?" explains an edge (keyboard)', async ({ page }) => {
  await open(page, '/connections/?focus=bank-for-international-settlements');
  const edge = page.locator('.react-flow__edge').first();
  await edge.focus();
  await page.keyboard.press('Enter');
  const drawer = page.getByTestId('why-drawer');
  await expect(drawer).toBeVisible();
  await expect(drawer).toContainText('Sources');
  await expect(drawer).toContainText('does not imply');
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
});

test('clicking a node opens its dossier', async ({ page }) => {
  await open(page, '/connections/?focus=federal-reserve');
  await page.locator('.react-flow__node[data-id="federal-reserve"]').click();
  await expect(page).toHaveURL(/\/entities\/federal-reserve\/$/);
});

test('list view offers an accessible alternative', async ({ page }) => {
  await open(page, '/connections/');
  await page.getByTestId('mode-list').click();
  const list = page.getByTestId('connections-list');
  await expect(list).toBeVisible();
  await list.getByText('Why is this connected?').first().click();
  await expect(list.locator('details[open]').first()).toContainText('Evidence');
});

test('filtered graph exports as SVG', async ({ page }) => {
  await open(page, '/connections/');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByTestId('export-svg').click()]);
  expect(download.suggestedFilename()).toBe('world-hierarchy-atlas-connections.svg');
  const path = await download.path();
  const fs = await import('node:fs');
  const svg = fs.readFileSync(path!, 'utf8');
  expect(svg).toContain('<svg');
  expect(svg).toContain('Dylan Louis Monroe');
});
