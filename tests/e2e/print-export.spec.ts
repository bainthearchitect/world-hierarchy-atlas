import { expect, test } from '@playwright/test';
import { open } from './helpers';

test('printable dossier carries citations, review date and attribution', async ({ page }) => {
  await open(page, '/print/entities/bank-for-international-settlements/');
  const sheet = page.getByTestId('print-sheet');
  await expect(sheet).toContainText('Last reviewed');
  await expect(sheet).toContainText('© 2023 Dylan Louis Monroe');
  await expect(sheet.getByRole('heading', { name: 'Sources' })).toBeVisible();
  expect(await sheet.locator('[id^="fn-"]').count()).toBeGreaterThan(1);
  await expect(page.getByTestId('print-button')).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('header').first()).toBeHidden();
  await expect(page.getByTestId('print-button')).toBeHidden();
});

test('complete atlas has contents, index and bibliography', async ({ page }) => {
  await open(page, '/print/atlas/');
  await expect(page.getByRole('heading', { name: 'Contents' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Index' })).toBeAttached();
  await expect(page.getByRole('heading', { name: 'Bibliography' })).toBeAttached();
  // Index entries link to dossier anchors that exist.
  const href = await page.locator('#index a').first().getAttribute('href');
  expect(await page.locator(href!).count()).toBe(1);
});

test('category report prints every record in the band', async ({ page }) => {
  await open(page, '/print/categories/unresolved-labels/');
  await expect(page.getByTestId('print-sheet').locator('article')).toHaveCount(10);
});

test('data downloads are served with the right types', async ({ request }) => {
  const csv = await request.get('/data/entities.csv');
  expect(csv.headers()['content-type']).toContain('text/csv');
  expect((await csv.text()).split('\n')[0]).toContain('id,name,sourceSpelling');
  const json = await request.get('/data/entities.json');
  const data = await json.json();
  expect(data.entities.length).toBe(165);
  expect(data.attribution).toContain('Dylan Louis Monroe');
  const svg = await request.get('/data/atlas-overview.svg');
  expect(svg.headers()['content-type']).toContain('image/svg+xml');
  const sources = await (await request.get('/data/sources.json')).json();
  expect(sources.sources.length).toBeGreaterThan(100);
  expect(sources.disclaimer).toContain('not');
  const edges = await (await request.get('/data/connections.json')).json();
  expect(edges.attribution).toContain('Dylan Louis Monroe');
  // Every exported edge carries at least one source.
  expect(edges.edges.every((e: { sources: string[] }) => e.sources.length > 0)).toBe(true);
});
