import { expect, test, type Page } from '@playwright/test';
import { arrive, open } from './open';

const cloud = (page: Page) =>
	page
		.locator('[data-cloud]')
		.first()
		.evaluate((el) => getComputedStyle(el).animationPlayState);

/** How each thing that the wind moves is turned, of those that show at this size. */
const turns = (page: Page, where: '#rf' | '[data-exit]') =>
	page
		.locator(`${where} [data-joint]`)
		.evaluateAll((all) =>
			all
				.filter((one) => one.getClientRects().length > 0)
				.map((one) => getComputedStyle(one).transform)
		);

const toTheEnd = async (page: Page) => {
	await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
	await arrive(page);
};

/** All of them go on turning. */
const expectWind = async (page: Page, where: '#rf' | '[data-exit]', different: number) => {
	await expect.poll(async () => new Set(await turns(page, where)).size).toBeGreaterThan(different);
	const before = await turns(page, where);
	await expect
		.poll(async () => (await turns(page, where)).filter((turn, i) => turn === before[i]).length)
		.toBe(0);
};

const expectStill = async (page: Page, where: '#rf' | '[data-exit]') => {
	await page.getByRole('button', { name: 'Pause motion' }).click();
	// Firefox stops them a few frames later.
	await page.waitForTimeout(300);
	const still = await turns(page, where);
	await page.waitForTimeout(400);
	expect(await turns(page, where)).toEqual(still);
};

test.describe('the wind', () => {
	test('sways the branches and the lanterns of the roof, each one in its own way, until the motion is paused', async ({
		page
	}) => {
		await open(page);
		await expectWind(page, '#rf', 6);
		await expectStill(page, '#rf');
	});

	test('never changes the trip of two pieces at once: the page would stumble', async ({ page }) => {
		await open(page);
		const ends = () =>
			page
				.locator('#rf [data-joint]')
				.evaluateAll((all) =>
					all.flatMap((one) => one.getAnimations().map((trip) => trip.effect!.getTiming().duration))
				);
		await expect.poll(async () => (await ends()).length).toBeGreaterThan(6);
		const all = (await ends()).filter((end) => Number(end) < 60_000);
		expect(all.length).toBeGreaterThan(6);
		expect(new Set(all).size).toBe(all.length);
	});

	test('sways the lanterns of the exit too', async ({ page }) => {
		test.skip(page.viewportSize()!.width < 620, 'They do not fit on a phone.');
		await open(page);
		await toTheEnd(page);
		await expectWind(page, '[data-exit]', 3);
		await expectStill(page, '[data-exit]');
	});

	test('goes on for whoever comes back to the roof', async ({ page }) => {
		await open(page);
		await expectWind(page, '#rf', 6);
		await toTheEnd(page);
		// More than what they take to wake up.
		await page.waitForTimeout(6500);
		await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
		await arrive(page);
		await expectWind(page, '#rf', 6);
	});

	test('takes what stands and what hangs to the same side', async ({ page }) => {
		await open(page);
		// For the same push, what hangs has to turn the other way, so that its free end goes to the right too.
		const sides = (which: string) =>
			page
				.locator(which)
				.evaluateAll((all: HTMLElement[]) => [
					...new Set(all.map((one) => Math.sign(parseFloat(one.dataset.joint!))))
				]);
		expect(await sides('#rf [data-bough] > [data-joint]')).toEqual([1]);
		expect(await sides('#rf [data-sign] [data-joint]')).toEqual([-1]);
		expect(await sides('[data-exit] [data-joint]')).toEqual([-1]);
	});

	test('leaves all still for whoever asked for less motion', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await open(page);
		await page.waitForTimeout(1500);
		expect((await turns(page, '#rf')).filter((turn) => turn !== 'none')).toEqual([]);
		await toTheEnd(page);
		await page.waitForTimeout(1500);
		expect((await turns(page, '[data-exit]')).filter((turn) => turn !== 'none')).toEqual([]);
	});
});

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

test('the branches and the clouds stay painted out of the window, so they are there on the way back', async ({
	page
}) => {
	await open(page);
	await page.evaluate(() =>
		scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })
	);
	await expect(page.locator('#rf')).toHaveAttribute('data-away');
	const painted = await page
		.locator('#rf')
		.evaluate((roof) =>
			[...roof.querySelectorAll('[data-bough], [data-cloud]')]
				.filter((one) => one.getClientRects().length > 0)
				.map((one) => getComputedStyle(one).visibility)
		);
	expect(painted.length).toBeGreaterThan(2);
	expect(new Set(painted)).toEqual(new Set(['visible']));
});
