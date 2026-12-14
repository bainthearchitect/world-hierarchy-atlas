import type { Page } from '@playwright/test';

/**
 * Navigate and wait until React has hydrated: the header is marked ready and no
 * client-keyed component is still showing its server-rendered placeholder state.
 * Interacting earlier races the client remount (typed text or focus can be lost).
 */
export async function open(page: Page, path: string) {
  const res = await page.goto(path);
  await page.waitForFunction(() => !!document.querySelector('header[data-ready]') && !document.querySelector('[data-hydrating]'));
  return res;
}
