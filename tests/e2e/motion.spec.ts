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

/** Which clouds there are and where each one starts, in pixels of the window. */
const clouds = (page: Page) =>
	page
		.locator('[data-cloud]')
		.evaluateAll((all: HTMLElement[]) =>
			all.map((el) => ({ id: el.dataset.cloud, x: el.getBoundingClientRect().x }))
		);

test('after a walk down the building the clouds go on from where they were', async ({ page }) => {
	await open(page);
	await expect.poll(() => cloud(page)).toBe('running');
	// Far from where they start, so going back there would show.
	await page.locator('[data-cloud]').evaluateAll((all) => {
		for (const el of all) for (const trip of el.getAnimations()) trip.currentTime = 9000;
	});
	const before = await clouds(page);
	await page.locator('#b1').scrollIntoViewIfNeeded();
	await expect.poll(() => cloud(page)).toBe('paused');
	await expect(page.locator('[data-cloud]').first()).toBeHidden();
	await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
	await expect.poll(() => cloud(page)).toBe('running');
	const after = await clouds(page);
	expect(after.map(({ id }) => id)).toEqual(before.map(({ id }) => id));
	for (const [i, { x }] of after.entries()) {
		expect(x).toBeGreaterThanOrEqual(before[i]!.x - 1);
		expect(x).toBeLessThan(before[i]!.x + 150);
	}
});

test('a cloud goes away only when all of it is out, and another one comes in', async ({ page }) => {
	await open(page);
	await expect.poll(() => cloud(page)).toBe('running');
	const nearest = page.locator('[data-cloud="4"]');
	/** Leaves it with that part of its width still in the window. */
	const leave = (inside: number) =>
		nearest.evaluate((el, inside) => {
			const [trip] = el.getAnimations();
			const { delay = 0, duration } = trip!.effect!.getTiming();
			const { width } = el.getBoundingClientRect();
			const done = (innerWidth + width * (1 - inside)) / (innerWidth + width);
			trip!.currentTime = done * Number(duration) + delay;
		}, inside);
	await leave(1 / 4);
	await page.waitForTimeout(400);
	await expect(nearest).toHaveCount(1);
	await leave(0.001);
	await expect(nearest).toHaveCount(0);
	const next = page.locator('[data-cloud="9"]');
	await expect(next).toHaveCount(1);
	const { x, width } = (await next.boundingBox())!;
	expect(x + width).toBeLessThan(width / 4);
	await expect(page.locator('[data-cloud]')).toHaveCount(5);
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
