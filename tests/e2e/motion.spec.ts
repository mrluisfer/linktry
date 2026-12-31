import { expect, test, type Page } from '@playwright/test';
import { open } from './open';

const cloud = (page: Page) =>
	page
		.locator('[data-cloud]')
		.first()
		.evaluate((el) => getComputedStyle(el).animationPlayState);

test('loops run only while visible and not paused', async ({ page }) => {
	await open(page);
	await expect.poll(() => cloud(page)).toBe('running');
	await page.getByRole('button', { name: 'Pause motion' }).click();
	await expect.poll(() => cloud(page)).toBe('paused');
	await page.getByRole('button', { name: 'Resume motion' }).click();
	await expect.poll(() => cloud(page)).toBe('running');
	await page.locator('#b1').scrollIntoViewIfNeeded();
	await expect.poll(() => cloud(page)).toBe('paused');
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

test('a tube of the sign cuts out when touched, then catches again', async ({ page }) => {
	await open(page);
	const lit = page.locator('[data-lit]').first();
	const light = () => lit.evaluate((el) => Number(getComputedStyle(el).opacity));
	await lit.evaluate((el) => Promise.all(el.getAnimations().map((start) => start.finished)));
	expect(await light()).toBe(1);
	await page.locator('[data-letter]').first().click();
	await page.waitForFunction(
		() => Number(getComputedStyle(document.querySelector('[data-lit]')!).opacity) < 0.5
	);
	await expect.poll(light).toBe(1);
});

test('each letter of the sign changes color on its own', async ({ page }) => {
	await open(page);
	const letters = page.locator('[data-letter]');
	const colors = () =>
		letters.evaluateAll((all) => all.map((el) => getComputedStyle(el).getPropertyValue('--tube')));
	const before = await colors();
	await letters.nth(1).click();
	await expect.poll(async () => (await colors())[1]).not.toBe(before[1]);
	const once = await colors();
	expect(once.filter((color, i) => color !== before[i])).toHaveLength(1);
	await letters.nth(1).click();
	await expect.poll(async () => (await colors())[1]).not.toBe(once[1]);
});

test('every visit deals the sign other colors, never two in a row', async ({ page }) => {
	const visits = new Set<string>();
	for (let visit = 0; visit < 3; visit++) {
		await page.goto('/');
		const colors = await page
			.locator('[data-letter]')
			.evaluateAll((all) => all.map((el) => getComputedStyle(el).getPropertyValue('--tube')));
		expect(colors.length).toBeGreaterThan(10);
		expect(
			colors.every((color, i) => /^#[0-9a-f]{6}$/.test(color) && color !== colors[i - 1])
		).toBe(true);
		visits.add(colors.join());
	}
	expect(visits.size).toBe(3);
});
