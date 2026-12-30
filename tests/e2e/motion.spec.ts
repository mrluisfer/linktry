import { expect, test, type Page } from '@playwright/test';
import { open } from './open';

const plane = (page: Page) =>
	page.locator('[data-plane]').evaluate((el) => getComputedStyle(el).animationPlayState);

test('loops run only while visible and not paused', async ({ page }) => {
	await open(page);
	await expect.poll(() => plane(page)).toBe('running');
	await page.getByRole('button', { name: 'Pause motion' }).click();
	await expect.poll(() => plane(page)).toBe('paused');
	await page.getByRole('button', { name: 'Resume motion' }).click();
	await expect.poll(() => plane(page)).toBe('running');
	await page.locator('#b1').scrollIntoViewIfNeeded();
	await expect.poll(() => plane(page)).toBe('paused');
});

test('GSAP is not part of the first load', async ({ request }) => {
	const html = await (await request.get('/')).text();
	const scripts = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(([, src]) => src!);
	expect(scripts.length).toBeGreaterThan(0);
	for (const src of scripts) {
		const code = await (await request.get(src)).text();
		expect(code.includes('_gsap'), src).toBe(false);
	}
});

test('a letter of the sign jumps when touched', async ({ page }) => {
	await open(page);
	const letter = page.locator('[data-letter]').first();
	await letter.evaluate((el) => Promise.all(el.getAnimations().map((drop) => drop.finished)));
	await letter.click();
	await page.waitForFunction(() => {
		const { transform } = getComputedStyle(document.querySelector('[data-letter]')!);
		return new DOMMatrix(transform).m42 < -20;
	});
});
