import type { Page } from '@playwright/test';

/** Opens a page and waits until the network is quiet, so React already answers to clicks. */
export async function open(page: Page, path = '/') {
	await page.goto(path, { waitUntil: 'networkidle' });
}

/** Waits for the page to stop moving: Playwright times out clicking in Firefox mid-scroll. */
export async function arrive(page: Page) {
	await page.evaluate(
		() =>
			new Promise<void>((done) => {
				let last = scrollY;
				let still = 0;
				const look = () => {
					still = scrollY === last ? still + 1 : 0;
					last = scrollY;
					if (still > 12) done();
					else requestAnimationFrame(look);
				};
				look();
			})
	);
}
