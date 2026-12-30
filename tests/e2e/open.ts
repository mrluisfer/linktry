import type { Page } from '@playwright/test';

/** Opens a page and waits until the network is quiet, so React already answers to clicks. */
export async function open(page: Page, path = '/') {
	await page.goto(path, { waitUntil: 'networkidle' });
}
