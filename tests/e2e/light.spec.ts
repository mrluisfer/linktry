import { expect, test, type Page } from '@playwright/test';
import { open } from './open';

test.use({ timezoneId: 'America/Mexico_City' });

/** A moment of the same day in Mexico, which has no other time in summer. */
const at = (hour: number, minute = 0) => new Date(Date.UTC(2026, 11, 30, hour + 6, minute));

async function visit(page: Page, time: Date, theme = 'auto') {
	await page.addInitScript((theme) => localStorage.setItem('linktry-theme', theme), theme);
	await page.clock.setFixedTime(time);
	await open(page);
}

/** The disc that shows, in pixels of the window. The sun is a light: its disc is the middle of it. */
const disc = (page: Page) =>
	page.evaluate(() => {
		const night = document.documentElement.dataset.sky === 'night';
		const box = document
			.querySelector(night ? '[data-moon]' : '[data-sun]')!
			.getBoundingClientRect();
		const size = box.width * (night ? 1 : 0.08);
		return { x: box.x + box.width / 2, y: box.y + box.height / 2, size };
	});
const arc = (page: Page) =>
	page.evaluate(() => Number(document.documentElement.style.getPropertyValue('--arc')));

for (const theme of ['light', 'dark'])
	test(`with the ${theme} theme, the light rises on the left and sets on the right`, async ({
		page
	}) => {
		const places = [];
		for (const time of [at(6, 15), at(9), at(12, 30), at(16), at(18, 45)]) {
			await visit(page, time, theme);
			places.push(await disc(page));
		}
		const [dawn, morning, noon, afternoon, dusk] = places;
		const xs = places.map(({ x }) => x);
		expect(xs).toEqual([...xs].sort((a, b) => a - b));
		expect(dawn!.x).toBeLessThan(page.viewportSize()!.width * 0.2);
		expect(dusk!.x).toBeGreaterThan(page.viewportSize()!.width * 0.75);
		expect(morning!.y).toBeLessThan(dawn!.y);
		expect(noon!.y).toBeLessThan(morning!.y);
		expect(noon!.y).toBeLessThan(afternoon!.y);
		expect(afternoon!.y).toBeLessThan(dusk!.y);
	});

test('the theme picks the sun or the moon, and the clock where it is', async ({ page }) => {
	for (const time of [at(9), at(22)]) {
		await visit(page, time, 'light');
		const sun = await disc(page);
		await visit(page, time, 'dark');
		const moon = await disc(page);
		await expect(page.locator('[data-moon]')).toBeVisible();
		await expect(page.locator('[data-sun]')).toBeHidden();
		expect(Math.abs(sun.x - moon.x)).toBeLessThan(1);
		expect(Math.abs(sun.y - moon.y)).toBeLessThan(1);
	}
});

test('once it is high, all of the disc shows', async ({ page }) => {
	// It opens the page six times.
	test.slow();
	for (const theme of ['light', 'dark'])
		for (const time of [at(8, 11), at(12, 30), at(16, 49)]) {
			await visit(page, time, theme);
			const { x, y, size } = await disc(page);
			const sign = (await page.locator('#rf [data-sign]').boundingBox())!;
			expect(x - size / 2).toBeGreaterThan(0);
			expect(x + size / 2).toBeLessThan(page.viewportSize()!.width);
			expect(y - size / 2).toBeGreaterThan(0);
			expect(y + size / 2).toBeLessThan(sign.y);
		}
});

test('it goes on while the page is open, and at sunset a new one rises', async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem('linktry-theme', 'light'));
	await page.clock.install({ time: at(18, 50) });
	await open(page);
	const before = await arc(page);
	// It jumps there: to go by every frame of those minutes takes too long where the processor draws them.
	await page.clock.fastForward(5 * 60_000);
	await expect.poll(() => arc(page)).toBeGreaterThan(before);
	expect((await disc(page)).x).toBeGreaterThan(page.viewportSize()!.width / 2);
	await page.clock.fastForward(6 * 60_000);
	// It stays day, as asked, and the sun takes the place of the moon that rises.
	await expect(page.locator('html')).toHaveAttribute('data-sky', 'day');
	await expect.poll(() => arc(page)).toBeLessThan(0.01);
	expect((await disc(page)).x).toBeLessThan(page.viewportSize()!.width / 2);
});

test('a laptop that slept wakes up with the light of that hour', async ({ page }) => {
	await page.clock.install({ time: at(9) });
	await open(page);
	expect(await arc(page)).toBeCloseTo(3 / 13, 2);
	// The clock moves and no timer runs: that is how it sleeps.
	await page.clock.setSystemTime(at(15));
	await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
	await expect.poll(() => arc(page)).toBeCloseTo(9 / 13, 2);
});

test('with less motion, the light goes on with the hour too', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.clock.install({ time: at(9) });
	await open(page);
	const middle = page.viewportSize()!.width / 2;
	expect((await disc(page)).x).toBeLessThan(middle);
	await page.clock.setSystemTime(at(16));
	await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
	await expect.poll(async () => (await disc(page)).x).toBeGreaterThan(middle);
});

test('the moon is larger near the horizon, and leans as it goes by', async ({ page }) => {
	const look = async (time: Date) => {
		await visit(page, time, 'dark');
		const { size } = await disc(page);
		const lean = await page
			.locator('[data-moon] > *')
			.evaluate((face) => parseFloat(getComputedStyle(face).rotate));
		return { size, lean };
	};
	const [rising, high, setting] = [
		await look(at(19, 30)),
		await look(at(0, 30)),
		await look(at(5))
	];
	expect(rising.size).toBeGreaterThan(high.size * 1.15);
	expect(setting.size).toBeGreaterThan(high.size * 1.1);
	expect(rising.lean).toBeLessThan(-20);
	expect(Math.abs(high.lean)).toBeLessThan(1);
	expect(setting.lean).toBeGreaterThan(20);
});

for (const [theme, ink] of [
	['light', 'rgb(27, 22, 38)'],
	['dark', 'rgb(255, 241, 217)']
] as const)
	test(`with the ${theme} theme, the hour colors the building too`, async ({ page }) => {
		const walls = new Set<string>();
		for (const time of [at(6, 20), at(12, 30), at(18, 40)]) {
			await visit(page, time, theme);
			walls.add(
				await page
					.locator('main')
					.evaluate((el) => getComputedStyle(el, '::before').backgroundColor)
			);
			// Only the walls change: the ink on them is always the same.
			await expect(page.locator('body')).toHaveCSS('color', ink);
		}
		expect(walls.size).toBe(3);
	});

test.describe('without scripts', () => {
	test.use({ javaScriptEnabled: false });

	test('it is noon', async ({ page }) => {
		await page.goto('/');
		const box = (await page.locator('[data-sun]').boundingBox())!;
		const { width, height } = page.viewportSize()!;
		expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThan(width * 0.08);
		expect(box.y + box.height / 2).toBeLessThan(height * 0.25);
	});
});
