import { expect, test, type Page } from '@playwright/test';
import { open } from './open';

const NIGHT = '2026-12-30T04:00:00Z';
const NOON = '2026-12-29T18:00:00Z';

test.use({ timezoneId: 'America/Mexico_City' });

const flying = (page: Page) => page.locator('[data-flying]').count();

/** Opens the page with a clock of our own and the shortest of the random waits. */
async function visit(page: Page, time: string) {
	await page.addInitScript(() => {
		Math.random = () => 0;
	});
	await page.clock.install({ time });
	await open(page);
	// The page is awake when the scene of the cloud takes it out of the sky. Before that, nobody follows the hour.
	await expect(page.locator('[data-trip]')).toHaveCount(0);
}

/** Skips a while, then looks at the sky for some seconds. */
async function wait(page: Page, ms: number) {
	// The cloud may have the turn, and it goes by the real clock: this sends it to the end of its trip.
	await page.evaluate(() => {
		for (const animation of document.getAnimations())
			if ((animation.effect as KeyframeEffect).target?.closest('[data-trip]')) animation.finish();
	});
	await page.clock.fastForward(ms);
	await page.clock.runFor(3000);
}

test('some nights a ship stops in front of the moon and leaves', async ({ page }) => {
	// It looks at every tenth of a second of the flight, and it may have to wait for its turn.
	test.slow();
	await visit(page, NIGHT);
	await wait(page, 20_000);
	expect(await flying(page)).toBe(0);
	await expect(async () => {
		await wait(page, 10_000);
		expect(await flying(page)).toBe(1);
	}).toPass();

	// From here on, time only moves when asked to.
	await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 200);
	const look = () =>
		page.evaluate(() => {
			const middle = (name: string) => {
				const box = document.querySelector(`[data-${name}]`)!.getBoundingClientRect();
				return box.top + box.height / 2;
			};
			const moonlight = document.querySelector<HTMLElement>('[data-moonlight]')!;
			const parts = [...document.querySelectorAll('[data-ship] *')];
			return {
				off: middle('ship') - middle('moon'),
				light: moonlight.hidden ? 0 : Number(getComputedStyle(moonlight).opacity),
				bends: parts.some(
					(part) => getComputedStyle(part).transform !== 'none' || part.getAnimations().length > 0
				)
			};
		});
	// One solid shape against the moon: nothing drawn on top of it.
	await expect(page.locator('[data-ship] svg > *')).toHaveCount(1);
	let [stopped, brightest] = [0, 0];
	for (let time = 0; time < 12_000 && (await flying(page)); time += 100) {
		const { off, light, bends } = await look();
		// It is a machine, not an animal: it moves whole, and no part of it moves on its own.
		expect(bends).toBe(false);
		if (Math.abs(off) < 12) stopped += 100;
		brightest = Math.max(brightest, light);
		await page.clock.runFor(100);
	}
	expect(await flying(page)).toBe(0);
	expect(stopped).toBeGreaterThanOrEqual(2800);
	// The lower the moon, the shorter the climb, and the slower its last pixels.
	expect(stopped).toBeLessThan(4900);
	// Meanwhile the moon lights the whole page, and then the page gets its own light back.
	expect(brightest).toBe(1);
	await expect(page.locator('[data-moonlight]')).toBeHidden();
	// The moon goes back to hanging from the window, not from a pixel.
	expect(await page.locator('[data-moon]').evaluate((moon: SVGElement) => moon.style.cssText)).toBe(
		''
	);
});

test('paused halfway, the page gets its light back and the ship waits', async ({ page }) => {
	await visit(page, NIGHT);
	await expect(async () => {
		await wait(page, 10_000);
		expect(await flying(page)).toBe(1);
	}).toPass();
	const moonlight = page.locator('[data-moonlight]');
	const light = async () => Number(await moonlight.evaluate((el) => getComputedStyle(el).opacity));
	expect(await light()).toBeGreaterThan(0);
	await page.getByRole('button', { name: 'Pause motion' }).click();
	await page.clock.runFor(1500);
	expect(await light()).toBe(0);
	expect(await flying(page)).toBe(1);
	await page.getByRole('button', { name: /motion/ }).click();
	await page.clock.runFor(300);
	expect(await light()).toBeGreaterThan(0);
});

test('the ship is behind every building by its place in the page, not by a z-index', async ({
	page
}) => {
	await open(page);
	const { before, layers } = await page.locator('[data-ship]').evaluate((ship) => {
		const flight = ship.parentElement!;
		const town = document.querySelector('[data-town]')!;
		return {
			before: Boolean(flight.compareDocumentPosition(town) & Node.DOCUMENT_POSITION_FOLLOWING),
			layers: [ship, flight, town].map((el) => getComputedStyle(el).zIndex)
		};
	});
	expect(before).toBe(true);
	expect(layers).toEqual(['auto', 'auto', 'auto']);
});

test('by day it never flies, and the light of day sends it home', async ({ page }) => {
	await visit(page, NOON);
	await wait(page, 600_000);
	expect(await flying(page)).toBe(0);
	const paint = (sky: string) =>
		page.evaluate((sky) => (document.documentElement.dataset.sky = sky), sky);
	await paint('night');
	// By then someone else may be flying, and the ship waits for its turn.
	await expect(async () => {
		await wait(page, 5000);
		expect(await flying(page)).toBe(1);
	}).toPass();
	await expect(page.locator('[data-ship]')).toBeVisible();
	await paint('day');
	await expect(page.locator('[data-ship]')).toBeHidden();
	await page.clock.runFor(200);
	expect(await flying(page)).toBe(0);
	await expect(page.locator('[data-moonlight]')).toBeHidden();
});

test('with the moon still low, behind the sign, it does not come', async ({ page }) => {
	// Ten past seven.
	await visit(page, '2026-12-30T01:10:00Z');
	await wait(page, 600_000);
	expect(await flying(page)).toBe(0);
});

test('with reduced motion it stays home', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.addInitScript(() => (Math.random = () => 0));
	await page.clock.install({ time: NIGHT });
	await open(page);
	await wait(page, 600_000);
	expect(await flying(page)).toBe(0);
});
