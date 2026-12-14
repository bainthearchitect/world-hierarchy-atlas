import { expect, test } from '@playwright/test';
import { open } from './helpers';

test('facet filters narrow results and persist in the URL', async ({ page }) => {
  await open(page, '/entities/');
  await expect(page.getByTestId('result-count')).toContainText('165 of 165');
  await page.getByTestId('filter-statuses-unresolved').check();
  await expect(page.getByTestId('result-count')).toContainText('10 of 165');
  await expect(page).toHaveURL(/status=unresolved/);
  await page.reload();
  await expect(page.getByTestId('filter-statuses-unresolved')).toBeChecked();
  await expect(page.getByTestId('result-count')).toContainText('10 of 165');
});

test('contradictory filters show the empty state, which can be cleared', async ({ page }) => {
  await open(page, '/entities/?status=unresolved&type=degree');
  await expect(page.getByTestId('empty-state')).toBeVisible();
  await page.getByRole('button', { name: 'Clear search and filters' }).click();
  await expect(page.getByTestId('result-count')).toContainText('165 of 165');
});

test('sorting by source coverage and chronology', async ({ page }) => {
  await open(page, '/entities/');
  await page.getByTestId('explorer-sort').selectOption('chrono');
  await expect(page).toHaveURL(/sort=chrono/);
  const first = await page.getByTestId('results').getByRole('heading').first().textContent();
  expect(first).toBeTruthy();
  await page.getByTestId('explorer-sort').selectOption('coverage');
  await expect(page).toHaveURL(/sort=coverage/);
});

test('active filter chips remove a filter', async ({ page }) => {
  await open(page, '/entities/?tier=gold');
  await page.getByRole('button', { name: /Remove filter Source-map tier: Gold/ }).click();
  await expect(page.getByTestId('result-count')).toContainText('165 of 165');
});

test('arrow keys move between results', async ({ page }) => {
  await open(page, '/entities/?category=think-tanks');
  const links = page.getByTestId('results').locator('h3 a');
  await links.first().focus();
  await page.keyboard.press('ArrowDown');
  await expect(links.nth(1)).toBeFocused();
});
