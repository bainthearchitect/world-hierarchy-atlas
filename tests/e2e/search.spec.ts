import { expect, test } from '@playwright/test';
import { open } from './helpers';

test('command palette finds a record by acronym and opens it', async ({ page }) => {
  await open(page, '/');
  await page.keyboard.press('Control+k');
  const input = page.getByTestId('search-input');
  await expect(input).toBeFocused();
  await input.fill('CFR');
  await expect(page.getByRole('option').first()).toContainText('Council on Foreign Relations');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/entities\/council-on-foreign-relations\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Council on Foreign Relations');
});

test('palette supports arrow keys, "/" shortcut and Escape', async ({ page }) => {
  await open(page, '/sources/');
  await page.locator('body').click();
  await page.keyboard.press('/');
  const input = page.getByTestId('search-input');
  await input.fill('bank');
  const options = page.getByRole('option');
  await expect(options.first()).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowDown');
  await expect(options.nth(1)).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Escape');
  await expect(input).toBeHidden();
});

test('palette shows an empty state', async ({ page }) => {
  await open(page, '/');
  await page.getByTestId('open-search').click();
  await page.getByTestId('search-input').fill('zzqxjvw');
  await expect(page.getByRole('status')).toContainText('No matches');
});

test('entity explorer searches aliases and source spellings', async ({ page }) => {
  await open(page, '/entities/');
  const box = page.getByTestId('explorer-search');
  await box.fill('The Craft');
  await expect(page.getByTestId('results').getByRole('heading').first()).toHaveText('Freemasonry');
  await box.fill('G.F.O.L.');
  await expect(page.getByTestId('results')).toContainText('G.F.O.L.');
  await expect(page).toHaveURL(/q=G\.F\.O\.L\./);
});
