import { expect, test, type Page } from '@playwright/test';
import { open } from './open';

const NIGHT = '2026-12-30T04:00:00Z';
const NOON = '2026-12-29T18:00:00Z';

test.use({ timezoneId: 'America/Mexico_City' });

/** What the scene gave to the graphics card. It goes by the real clock, not by ours. */
type Flight = () => Animation[];
type Watch = { together: boolean; cloud: boolean; ship: boolean };

/** Opens the page with a clock of our own, the shortest waits and someone who looks at every frame. */
async function visit(page: Page, time: string) {
	await page.addInitScript(() => {
		Math.random = () => 0;
		const watch: Watch = { together: false, cloud: false, ship: false };
		const flight: Flight = () =>
			document
				.getAnimations()
				.filter(({ effect }) =>
					(effect as KeyframeEffect).target?.closest('[data-trip], [data-moon]')
				);
		Object.assign(window, { watch, flight });
		const look = () => {
			const cloud = Boolean(document.querySelector('[data-trip]:not([hidden])'));
			const ship = Boolean(document.querySelector('[data-flying]'));
			watch.cloud ||= cloud;
			watch.ship ||= ship;
			watch.together ||= cloud && ship;
			requestAnimationFrame(look);
		};
		requestAnimationFrame(look);
	});
	await page.clock.install({ time });
	await open(page);
	// Its scene is ready when it takes the trip out of the page.
	await expect(page.locator('[data-trip]')).toHaveCount(0);
}

const watched = (page: Page) => page.evaluate(() => (window as unknown as { watch: Watch }).watch);
const crossing = async (page: Page) => (await page.locator('[data-trip]').count()) === 1;
const flying = async (page: Page) => (await page.locator('[data-flying]').count()) === 1;
const paint = (page: Page, sky: string) =>
	page.evaluate((sky) => (document.documentElement.dataset.sky = sky), sky);

/** Lets the time run until something happens, up to some seconds. */
async function until(page: Page, happens: () => Promise<boolean>, seconds: number, step = 500) {
	for (let time = 0; time < seconds * 1000; time += step) {
		if (await happens()) return;
		await page.clock.runFor(step);
	}
	expect(await happens()).toBe(true);
}

/** Skips the wait. By day the ship stays home, so the turn is for the cloud. */
async function send(page: Page) {
	await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 100_000);
	await until(page, () => crossing(page), 8, 250);
}

/** Where it is, in pixels, from the middle of the sun or the moon, and where its ribbons end. */
const place = (page: Page) =>
	page.locator('[data-trip]').evaluate((trip) => {
		const box = trip.getBoundingClientRect();
		const cloud = trip.querySelector('[data-zuiun]')!;
		const { m41: x, m42: y } = new DOMMatrix(getComputedStyle(cloud).transform);
		const ribbons = [...cloud.querySelectorAll('[data-lit] [data-ribbon]')];
		const left = Math.min(...ribbons.map((ribbon) => ribbon.getBoundingClientRect().left));
		return { x, y, left, disc: { x: box.x + box.width / 2, y: box.y + box.height / 2 } };
	});

/** Leaves it still at a distance from the disc, or as far as it goes, with its inside painted there. */
async function hold(page: Page, distance: number) {
	await page.evaluate((distance) => {
		const cloud = document.querySelector('[data-zuiun]')!;
		const flight = (window as unknown as { flight: Flight }).flight();
		const end = Number(flight[0]!.effect!.getTiming().duration);
		for (const animation of flight) animation.pause();
		for (let time = 0; time < end; time += 20) {
			for (const animation of flight) animation.currentTime = time;
			if (new DOMMatrix(getComputedStyle(cloud).transform).m41 >= distance) break;
		}
	}, distance);
	await page.clock.runFor(100);
}

/** Sends it to the end of its trip. */
async function finish(page: Page) {
	await page.evaluate(() => {
		for (const animation of (window as unknown as { flight: Flight }).flight()) animation.finish();
	});
	await until(page, async () => !(await crossing(page)), 2, 100);
}

type Box = { x: number; y: number; width: number; height: number };

/** How much two parts of the window stand out from each other, by the color most of each one has. */
async function contrast(page: Page, boxes: [Box, Box]) {
	const shot = (await page.screenshot({ scale: 'css' })).toString('base64');
	return page.evaluate(
		async ({ shot, boxes }) => {
			const blob = await (await fetch(`data:image/png;base64,${shot}`)).blob();
			const image = await createImageBitmap(blob);
			const { width, height } = image;
			const paper = Object.assign(document.createElement('canvas'), { width, height }).getContext(
				'2d'
			)!;
			paper.drawImage(image, 0, 0);
			const [a, b] = boxes.map(({ x, y, width, height }) => {
				const { data } = paper.getImageData(x, y, width, height);
				const lights = Array.from({ length: data.length / 4 }, (_, i) => {
					const [red, green, blue] = [...data.slice(i * 4, i * 4 + 3)].map((value) => {
						const part = value / 255;
						return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
					});
					return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue! + 0.05;
				}).sort((one, other) => one - other);
				return lights[Math.floor(lights.length / 2)]!;
			});
			return Math.max(a! / b!, b! / a!);
		},
		{ shot, boxes }
	);
}

for (const sky of ['day', 'night'])
	test(`by ${sky} it crosses the window, dark against the disc, and goes away`, async ({
		page
	}) => {
		await visit(page, NOON);
		await send(page);
		await paint(page, sky);
		const size = await page.locator('[data-trip]').evaluate((trip) => trip.clientWidth);
		const [lit, dark] = ['lit', 'dark'].map((name) => page.locator(`[data-trip] [data-${name}]`));

		// It comes from out of the window, with its own colors.
		expect((await place(page)).left).toBeLessThan(0);
		await expect(lit!).toBeVisible();
		await expect(dark!).toBeHidden();

		await hold(page, 0);
		const { x, y, disc } = await place(page);
		expect(Math.abs(x)).toBeLessThan(size * 0.04);
		expect(Math.abs(y)).toBeLessThan(size * 0.04);
		await expect(dark!).toHaveCSS('opacity', '1');
		await expect(lit!).toBeHidden();
		const part = (down: number, width: number, height: number) => ({
			x: Math.round(disc.x + x - (size * width) / 2),
			y: Math.round(disc.y + y + size * down),
			width: Math.round(size * width),
			height: Math.round(size * height)
		});
		expect(await contrast(page, [part(-0.1, 0.4, 0.2), part(-0.36, 0.08, 0.04)])).toBeGreaterThan(
			7
		);

		// On the other side it goes on, and leaves the page only when all of it is out.
		await hold(page, Infinity);
		expect((await place(page)).left).toBeGreaterThan(page.viewportSize()!.width);
		await finish(page);
		await expect(page.locator('[data-moon]')).toHaveCSS('transform', 'none');
	});

test('with both of them due at once, one waits for the other and they never meet', async ({
	page
}) => {
	test.slow();
	await visit(page, NIGHT);
	await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 600_000);
	await until(
		page,
		async () => {
			if (await crossing(page)) {
				// Time for the ship to come, if it could.
				await hold(page, 0);
				await page.clock.runFor(3000);
				await finish(page);
			}
			const { cloud, ship } = await watched(page);
			return cloud && ship && !(await flying(page));
		},
		60
	);
	expect((await watched(page)).together).toBe(false);
});

test('if night falls while it crosses, the ship waits for it to leave', async ({ page }) => {
	test.slow();
	await visit(page, NOON);
	await send(page);
	await paint(page, 'night');
	await hold(page, 0);
	await page.clock.runFor(6000);
	expect((await watched(page)).ship).toBe(false);
	await finish(page);
	await until(page, () => flying(page), 20);
	expect(await watched(page)).toEqual({ together: false, cloud: true, ship: true });
});

test('it stops with the pause button and out of sight, and goes on from there', async ({
	page
}) => {
	await visit(page, NOON);
	await send(page);
	// So slow that it is still there at the end.
	await page.evaluate(() => {
		for (const animation of (window as unknown as { flight: Flight }).flight())
			animation.playbackRate = 0.2;
	});
	const travels = async () => {
		const { x } = await place(page);
		await page.waitForTimeout(600);
		return (await place(page)).x - x;
	};
	expect(await travels()).toBeGreaterThan(3);
	await page.getByRole('button', { name: 'Pause motion' }).click();
	await expect.poll(travels).toBe(0);
	await page.getByRole('button', { name: 'Resume motion' }).click();
	expect(await travels()).toBeGreaterThan(3);

	const sky = page.locator('[data-trip]').locator('..');
	await page.evaluate(() => scrollTo({ top: innerHeight * 3, behavior: 'instant' }));
	await expect(sky).not.toHaveAttribute('data-active');
	await expect.poll(travels).toBe(0);
	await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
	await expect(sky).toHaveAttribute('data-active');
	expect(await travels()).toBeGreaterThan(3);
});

test('another width of the window takes it along with the disc', async ({ page }) => {
	await visit(page, NOON);
	await send(page);
	await hold(page, 0);
	const { height } = page.viewportSize()!;
	await page.setViewportSize({ width: 600, height });
	await expect.poll(async () => Math.abs((await place(page)).x)).toBeLessThan(12);
	await hold(page, Infinity);
	expect((await place(page)).left).toBeGreaterThan(600);
});

test('it is only decoration, behind every building', async ({ page }) => {
	await visit(page, NOON);
	await send(page);
	const trip = await page.locator('[data-trip]').evaluate((trip) => ({
		hidden: Boolean(trip.closest('[aria-hidden="true"]')),
		touch: getComputedStyle(trip.querySelector('[data-zuiun]')!).pointerEvents,
		before: Boolean(
			trip.compareDocumentPosition(document.querySelector('[data-town]')!) &
			Node.DOCUMENT_POSITION_FOLLOWING
		)
	}));
	expect(trip).toEqual({ hidden: true, touch: 'none', before: true });
});

test('with the sun still low, it does not come', async ({ page }) => {
	// Ten past six.
	await visit(page, '2026-12-30T12:10:00Z');
	await page.clock.fastForward(600_000);
	await page.clock.runFor(8000);
	expect((await watched(page)).cloud).toBe(false);
});

test('with reduced motion it stays home', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.addInitScript(() => (Math.random = () => 0));
	await page.clock.install({ time: NOON });
	await open(page);
	await page.clock.fastForward(600_000);
	await page.clock.runFor(4000);
	await expect(page.locator('[data-trip]')).toBeHidden();
});
