import { expect, test } from '@playwright/test';
import { open } from './helpers';

test('reader corrections are stored locally as pending review and never published', async ({ page }) => {
  await open(page, '/entities/swift/');
  await page.getByRole('button', { name: 'Save for review' }).click();
  const form = page.getByRole('region', { name: /Report an error/ });
  await expect(form.getByRole('alert')).toContainText('at least five characters');
  await page.getByLabel('Summary').fill('Founding date needs a second source');
  await page.getByLabel('Details').fill('Please check the 1973 date against the founding documents.');
  await page.getByRole('button', { name: 'Save for review' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'pending review' })).toBeVisible();

  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('wha:submissions:v1') ?? '[]'));
  expect(stored).toHaveLength(1);
  expect(stored[0]).toMatchObject({ entityId: 'swift', status: 'pending-review' });

  // It is not shown on the public dossier…
  await page.reload();
  await expect(page.locator('article')).not.toContainText('Founding date needs a second source');
  // …only in the reviewer's local queue on this device.
  await open(page, '/review/#submissions');
  await expect(page.getByText('Founding date needs a second source')).toBeVisible();
  await page.getByRole('button', { name: /Delete note/ }).click();
  await expect(page.getByText('No notes drafted on this device.')).toBeVisible();
});
