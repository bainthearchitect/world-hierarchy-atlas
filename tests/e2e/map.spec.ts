import { expect, test } from '@playwright/test';
import { open } from './helpers';

test('selecting a tier lists its records and filters by band', async ({ page }) => {
  await open(page, '/map/');
  // Click the band itself (the group also holds the side label, so its box centre is empty space).
  await page.getByTestId('tier-silver').locator('polygon').first().click();
  const panel = page.getByTestId('tier-panel');
  await expect(panel.getByRole('heading', { level: 2 })).toHaveText('Silver: Secret Societies & Think Tanks');
  await expect(page).toHaveURL(/tier=silver/);
  await page.getByTestId('subcat-think-tanks').click();
  await expect(panel).toContainText('Council on Foreign Relations');
  await expect(panel).not.toContainText('Shriners International');
});

test('tiers are keyboard operable', async ({ page }) => {
  await open(page, '/map/');
  await page.getByTestId('tier-aether').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('tier-aether')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('tier-panel')).toContainText('Seraphim');
});

test('evidence view toggles and is remembered', async ({ page }) => {
  await open(page, '/map/?tier=gold');
  await page.getByTestId('view-evidence').click();
  await expect(page.getByTestId('view-evidence')).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByRole('list', { name: 'Evidence colour key' })).toBeVisible();
  await open(page, '/map/');
  await expect(page.getByTestId('view-evidence')).toHaveAttribute('aria-checked', 'true');
  const stored = await page.evaluate(() => localStorage.getItem('wha:prefs:v1'));
  expect(JSON.parse(stored!)).toMatchObject({ pyramidView: 'evidence' });
});

test('the unplaced bucket explains why records have no tier', async ({ page }) => {
  await open(page, '/map/?tier=none');
  await expect(page.getByTestId('tier-panel')).toContainText('could not be verified');
});
