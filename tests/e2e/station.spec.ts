import { expect, test, type Locator, type Page } from '@playwright/test';
import { site } from '../../content/site';
import { arrive, open } from './open';

const track = (page: Page) => page.locator('[data-train]');
const wagon = (page: Page, id: string) => page.locator(`#wagon-${id}`);
const stops = (page: Page) => page.getByRole('navigation', { name: 'Line map' }).getByRole('link');

/** How far from the middle of the platform it is, in pixels. */
const offCenter = (element: Locator) =>
	element.evaluate((el) => {
		const box = el.getBoundingClientRect();
		const room = el.closest('[data-room]')!.getBoundingClientRect();
		return Math.abs(box.x + box.width / 2 - room.x - room.width / 2);
	});

test('every link is a wagon and a stop on the map', async ({ page }) => {
	await open(page, '/#b2');
	await arrive(page);
	await expect(track(page).getByRole('link')).toHaveCount(site.links.length);
	await expect(stops(page)).toHaveCount(site.links.length);
	for (const [i, { id, label, handle, url }] of site.links.entries()) {
		await expect(wagon(page, id)).toHaveAttribute('href', url);
		await expect(wagon(page, id)).toHaveAttribute('target', '_blank');
		await expect(wagon(page, id)).toHaveAttribute('rel', 'noreferrer');
		await expect(wagon(page, id)).toContainText(label);
		await expect(wagon(page, id)).toContainText(handle);
		await expect(stops(page).nth(i)).toContainText(label);
		await expect(stops(page).nth(i)).toBeInViewport({ ratio: 0.9 });
	}
});

test('a stop brings its wagon to the platform, and the board announces it', async ({ page }) => {
	await open(page, '/#b2');
	await arrive(page);
	const board = page.locator('[data-led]');
	for (const i of [5, 1, site.links.length - 1]) {
		const { id, label, handle } = site.links[i]!;
		await stops(page).nth(i).click();
		await expect.poll(() => offCenter(wagon(page, id))).toBeLessThan(2);
		await expect(wagon(page, id)).toBeFocused();
		await expect(wagon(page, id)).toHaveAttribute('data-at');
		await expect(stops(page).nth(i)).toHaveAttribute('aria-current', 'true');
		await expect(page.locator('[data-room=train] [aria-current]')).toHaveCount(1);
		await expect(board).toContainText(label);
		await expect(board).toContainText(handle);
	}
	expect(page.url()).toMatch(/#b2$/);
});

test('the board gives the same news in Japanese, where it fits', async ({ page }, { project }) => {
	test.slow();
	await reach(page);
	const japanese = page.locator('[data-led-ja]');
	await expect(japanese).toBeVisible({
		visible: project.name !== 'phone' && project.name !== 'safari'
	});
	await expect(japanese).toHaveText('停車中');
	await track(page).evaluate((el) => el.scrollTo({ left: 1e5, behavior: 'instant' }));
	await expect(page.locator('[data-led]')).toContainText('Now departing', { timeout: 30_000 });
	await expect(japanese).toHaveText('発車します');
	// Nothing on the board is cut.
	const cut = await page
		.locator('[data-led], [data-led-ja]')
		.evaluateAll(
			(all) =>
				all
					.flatMap((el) => [el, ...el.children])
					.filter((el) => el.scrollWidth > el.clientWidth + 1).length
		);
	expect(cut).toBe(0);
});

test('the doors open only at the wagon that is on the platform', async ({ page }) => {
	await open(page, '/#b2');
	await arrive(page);
	const { id } = site.links[3]!;
	await stops(page).nth(3).click();
	/** How much of the doorway its left leaf still covers. */
	const closed = (of: string) =>
		wagon(page, of)
			.locator('[data-leaf]')
			.first()
			.evaluate((leaf) => {
				const door = leaf.parentElement!.getBoundingClientRect();
				return (leaf.getBoundingClientRect().right - door.left) / (door.width / 2);
			});
	await expect.poll(() => closed(id)).toBeLessThan(0.4);
	await expect.poll(() => closed(site.links[2]!.id)).toBeGreaterThan(0.9);
});

test('going down to the station, the train comes in and stops', async ({ page }) => {
	await open(page);
	await page.evaluate(() => {
		const train = document.querySelector('[data-train]')!;
		const room = train.closest('[data-room]')!;
		// Where its trip starts, even if the first frame of the platform takes longer than most of it.
		train.addEventListener('animationstart', ({ target }) => {
			if (target !== train) return;
			const arrival = train.getAnimations().find((one) => one instanceof CSSAnimation)!;
			const now = arrival.currentTime;
			arrival.currentTime = 0;
			const from = train.getBoundingClientRect().x - room.getBoundingClientRect().x;
			arrival.currentTime = now;
			Object.assign(window, { from });
		});
	});
	await page.locator('nav[aria-label="Floors"] a[href="#b2"]').click();
	const from = () => page.evaluate(() => (window as unknown as { from?: number }).from ?? 0);
	await expect.poll(from).toBeGreaterThan(200);
	await expect.poll(() => offCenter(wagon(page, site.links[0]!.id))).toBeLessThan(2);
	await expect(wagon(page, site.links[0]!.id)).toHaveAttribute('data-at');
	await expect(page.locator('[data-led]')).toContainText(site.links[0]!.handle);
});

test('while the station is only peeping in, the train waits to be seen', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 800 });
	await open(page);
	await page.evaluate(() => {
		const { top } = document.querySelector('[data-room=train]')!.getBoundingClientRect();
		scrollBy({ top: top - innerHeight + 90, behavior: 'instant' });
	});
	const comings = () => track(page).evaluate((el) => el.getAnimations().length);
	await expect(page.locator('[data-room=train]')).toHaveAttribute('data-active');
	expect(await comings()).toBe(0);
	await page.evaluate(() => scrollBy({ top: 300, behavior: 'instant' }));
	await expect.poll(comings).toBe(1);
});

/** Goes up to the roof until the station is out of sight, does something there, and comes back. */
async function goUpAndBack(page: Page, meanwhile?: () => Promise<unknown>) {
	await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
	await expect(track(page).locator('..')).toHaveAttribute('data-away');
	await meanwhile?.();
	await page.evaluate(() =>
		document
			.querySelector('[data-room=train]')!
			.scrollIntoView({ block: 'center', behavior: 'instant' })
	);
	await expect(track(page).locator('..')).not.toHaveAttribute('data-away');
}

/** Counts from now on how many times the train comes in, and how far from its place it is seen. */
const watchTrips = (page: Page) =>
	page.evaluate(() => {
		const train = document.querySelector('[data-train]')!;
		const room = train.closest('[data-room]')!;
		const rest = train.getBoundingClientRect().x - room.getBoundingClientRect().x;
		const seen = { comings: 0, off: 0 };
		Object.assign(window, { seen });
		train.addEventListener('animationstart', ({ target }) => {
			if (target === train) seen.comings++;
		});
		const look = () => {
			const x = train.getBoundingClientRect().x - room.getBoundingClientRect().x;
			seen.off = Math.max(seen.off, Math.abs(x - rest));
			requestAnimationFrame(look);
		};
		look();
	});
const trips = (page: Page) =>
	page.evaluate(() => (window as unknown as { seen: { comings: number; off: number } }).seen);

test('whoever goes up and comes back finds the train where it was', async ({ page }) => {
	await reach(page);
	await stops(page).nth(3).click();
	await stopped(page, 3);
	await watchTrips(page);
	for (let time = 0; time < 2; time++) {
		await goUpAndBack(page);
		// More than enough for a train that came in again to show.
		await page.waitForTimeout(500);
		await stopped(page, 3);
	}
	expect(await trips(page)).toEqual({ comings: 0, off: 0 });
});

test('a train that was coming in does not start again for whoever looks away', async ({ page }) => {
	await open(page);
	await page.evaluate(() => {
		const train = document.querySelector('[data-train]')!;
		const seen = { comings: 0 };
		Object.assign(window, { seen });
		train.addEventListener('animationstart', ({ target }) => {
			if (target === train) seen.comings++;
		});
		document
			.querySelector('[data-room=train]')!
			.scrollIntoView({ block: 'center', behavior: 'instant' });
	});
	await expect.poll(async () => (await trips(page)).comings).toBe(1);
	await goUpAndBack(page);
	await expect(track(page)).not.toHaveAttribute('data-arriving');
	await stopped(page, 0);
	expect((await trips(page)).comings).toBe(1);
});

test('a train that was leaving waits at the platform for whoever comes back', async ({ page }) => {
	test.slow();
	await depart(page);
	await goUpAndBack(page, () => expect(track(page)).not.toHaveAttribute('data-going'));
	const off = await offCenter(wagon(page, site.links[0]!.id));
	expect(off).toBeLessThan(2);
	await expect(track(page).getByRole('link')).toHaveCount(site.links.length);
	await expect(page.locator('[data-led]')).toContainText('Now boarding');
});

test('whoever asked for less motion gets the wagon at once', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await open(page, '/#b2');
	await arrive(page);
	const last = site.links.length - 1;
	await expect(wagon(page, site.links[0]!.id)).toHaveAttribute('data-at');
	await stops(page).nth(last).focus();
	const off = await stops(page)
		.nth(last)
		.evaluate(async (stop: HTMLElement, id) => {
			stop.click();
			await new Promise(requestAnimationFrame);
			const box = document.getElementById(id)!.getBoundingClientRect();
			const room = stop.closest('[data-room]')!.getBoundingClientRect();
			return Math.abs(box.x + box.width / 2 - room.x - room.width / 2);
		}, `wagon-${site.links[last]!.id}`);
	expect(off).toBeLessThan(2);
});

test('with the keyboard every wagon stops in sight', async ({ page }) => {
	await open(page, '/#b2');
	await arrive(page);
	for (const { id } of site.links) {
		await wagon(page, id).focus();
		await expect(wagon(page, id)).toBeInViewport({ ratio: 0.9 });
	}
});

test('paused, the train can be moved by hand', async ({ page }) => {
	await open(page, '/#b2');
	await arrive(page);
	await page.getByRole('button', { name: 'Pause motion' }).click();
	await track(page).evaluate((el) => el.scrollTo({ left: 400, behavior: 'instant' }));
	expect(await track(page).evaluate((el) => el.scrollLeft)).toBeGreaterThan(300);
	await expect(page.locator('[data-room=train] [aria-current]')).not.toContainText(
		site.links[0]!.label
	);
});

test('every stop can be pressed on the narrowest phone', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 640 });
	await open(page, '/#b2');
	const room = (await page.locator('[data-room=train]').boundingBox())!;
	const boxes = await Promise.all((await stops(page).all()).map((stop) => stop.boundingBox()));
	for (const box of boxes) {
		expect(Math.min(box!.width, box!.height)).toBeGreaterThanOrEqual(44);
		expect(box!.x).toBeGreaterThanOrEqual(room.x);
		expect(box!.x + box!.width).toBeLessThanOrEqual(room.x + room.width);
		expect(box!.y + box!.height).toBeLessThanOrEqual(room.y + room.height);
	}
});

test('every platform has its logo inside its wagon, and none on the map', async ({ page }) => {
	await open(page, '/#b2');
	const logos = page.locator('[data-train] a :has(> [data-leaf]) [data-brand]');
	await expect(logos).toHaveCount(site.links.length);
	for (const logo of await logos.all())
		await expect
			.poll(() => logo.evaluate((image: HTMLImageElement) => image.naturalWidth))
			.toBeGreaterThan(0);
	await expect(page.locator('[data-room=train] [data-brand]')).toHaveCount(site.links.length);
});

/** Waits for the train to be still, with that wagon in the middle and its doors free to open. */
async function stopped(page: Page, i: number) {
	const { id } = site.links[i]!;
	await expect(wagon(page, id)).toHaveAttribute('data-at');
	await expect(track(page)).not.toHaveAttribute('data-moving');
	await expect(track(page)).not.toHaveAttribute('data-driven');
	expect(await offCenter(wagon(page, id))).toBeLessThan(2);
}

/** A place of the train to put the mouse on, once it is in. */
async function reach(page: Page) {
	await open(page, '/#b2');
	await arrive(page);
	await expect(track(page)).toHaveAttribute('data-grab');
	await expect(track(page)).not.toHaveAttribute('data-arriving');
	await stopped(page, 0);
	const { x, y, width, height } = (await track(page).boundingBox())!;
	return { x: x + width / 2, y: y + height / 2 };
}

test('the mouse pulls the train, which stops at a wagon and opens no link', async ({
	page,
	isMobile
}) => {
	test.skip(isMobile, 'It has no mouse');
	const { x, y } = await reach(page);
	const popups: Page[] = [];
	page.on('popup', (popup) => popups.push(popup));
	await page.mouse.move(x + 60, y);
	await page.mouse.down();
	await page.mouse.move(x, y, { steps: 6 });
	const before = await track(page).evaluate((el) => el.scrollLeft);
	await page.mouse.move(x - 100, y, { steps: 10 });
	await expect(track(page)).toHaveAttribute('data-grab', 'held');
	// It goes with the hand, pixel by pixel.
	const pulled = (await track(page).evaluate((el) => el.scrollLeft)) - before;
	expect(Math.abs(pulled - 100)).toBeLessThan(2);
	await page.waitForTimeout(150);
	await page.mouse.up();
	await stopped(page, 1);
	expect(popups).toHaveLength(0);
	// And a click is still a click.
	const popup = page.waitForEvent('popup');
	await wagon(page, site.links[1]!.id).click();
	await popup;
});

test('with Shift, each notch of the wheel is a wagon', async ({ page, isMobile }) => {
	test.skip(isMobile, 'It has no wheel');
	const { x, y } = await reach(page);
	const top = await page.evaluate(() => scrollY);
	await page.mouse.move(x, y);
	await page.keyboard.down('Shift');
	await page.mouse.wheel(0, 100);
	await stopped(page, 1);
	await page.mouse.wheel(0, 100);
	await page.mouse.wheel(0, 100);
	await stopped(page, 3);
	await page.mouse.wheel(0, -100);
	await stopped(page, 2);
	await page.keyboard.up('Shift');
	expect(await page.evaluate(() => scrollY)).toBe(top);
});

test('a finger scrolls the train, and it stops at a wagon', async ({ page }, { project }) => {
	test.skip(project.name !== 'phone', 'Only Chrome lets a test move a finger');
	const { x, y } = await reach(page);
	const chrome = await page.context().newCDPSession(page);
	const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', by?: number) =>
		chrome.send('Input.dispatchTouchEvent', {
			type,
			touchPoints: by === undefined ? [] : [{ x: Math.round(x + 90 - by), y: Math.round(y) }]
		});
	await touch('touchStart', 0);
	for (let by = 15; by <= 180; by += 15) {
		await touch('touchMove', by);
		await page.waitForTimeout(16);
	}
	await touch('touchEnd');
	await expect(wagon(page, site.links[0]!.id)).not.toHaveAttribute('data-at');
	const i = await page
		.locator('[data-train] a')
		.evaluateAll((all) => all.findIndex((el) => el.hasAttribute('data-at')));
	await stopped(page, i);
});

test('nobody travels with the doors open', async ({ page }) => {
	await reach(page);
	const last = site.links.length - 1;
	await stops(page).nth(last).click();
	await expect(track(page)).toHaveAttribute('data-moving');
	/** How far open the doors of the first wagon are, from 0 to 1. */
	const open = () =>
		wagon(page, site.links[0]!.id)
			.locator('[data-leaf]')
			.first()
			.evaluate((leaf) => Math.abs(new DOMMatrix(getComputedStyle(leaf).transform).e));
	await expect.poll(open).toBe(0);
	await stopped(page, last);
});

test('left alone, it goes on to the next wagon by itself', async ({ page }) => {
	test.slow();
	await reach(page);
	// It waits by frames, five seconds of them: on a slow computer they take longer.
	await expect(wagon(page, site.links[1]!.id)).toHaveAttribute('data-at', '', { timeout: 30_000 });
	await stopped(page, 1);
});

test('with the mouse on a wagon the train waits', async ({ page, isMobile }) => {
	test.skip(isMobile, 'It has no mouse');
	const { x, y } = await reach(page);
	await page.mouse.move(x, y);
	await page.waitForTimeout(7000);
	await stopped(page, 0);
});

/**
 * Leaves it at its last wagon as if it had got there alone, and waits for it to go. It waits by frames, so
 * on a slow computer it takes longer than the five seconds of its timetable.
 */
async function depart(page: Page) {
	await reach(page);
	await track(page).evaluate((el) => el.scrollTo({ left: 1e5, behavior: 'instant' }));
	await expect(track(page)).toHaveAttribute('data-going', '', { timeout: 30_000 });
}

test('after the last wagon it leaves by the left, and another one comes in by the right', async ({
	page
}) => {
	test.slow();
	await reach(page);
	await page.evaluate(() => {
		const train = document.querySelector('[data-train]')!.firstElementChild!;
		const room = train.closest('[data-room]')!;
		const seen = window as unknown as { cars: Set<number>; back: number; early: number };
		Object.assign(seen, { cars: new Set(), back: 0, early: 0 });
		let before = Infinity;
		let first = train.firstElementChild;
		const look = () => {
			const going = train.parentElement!.hasAttribute('data-going');
			const tail = train.lastElementChild?.getBoundingClientRect().left;
			if (going && tail !== undefined) {
				seen.cars.add(train.children.length);
				// Nothing that is still in sight goes away, and the others do not notice.
				if (before !== Infinity && tail > before + 1) seen.back++;
				const next = train.firstElementChild!;
				const edge = room.getBoundingClientRect().left;
				if (next !== first && next.getBoundingClientRect().left > edge + 40) seen.early++;
				first = next;
				before = tail;
			}
			requestAnimationFrame(look);
		};
		look();
	});
	await track(page).evaluate((el) => el.scrollTo({ left: 1e5, behavior: 'instant' }));
	await expect(track(page)).toHaveAttribute('data-gone', '', { timeout: 30_000 });
	await expect(track(page).getByRole('link')).toHaveCount(0);
	const seen = await page.evaluate(() => {
		const { cars, back, early } = window as unknown as {
			cars: Set<number>;
			back: number;
			early: number;
		};
		return { steps: cars.size, back, early };
	});
	expect(seen.steps).toBeGreaterThanOrEqual(3);
	expect(seen.back).toBe(0);
	expect(seen.early).toBe(0);
	await expect(track(page)).toHaveAttribute('data-arriving', '', { timeout: 15_000 });
	await expect(track(page).getByRole('link')).toHaveCount(site.links.length);
	await expect(track(page)).not.toHaveAttribute('data-arriving');
	await stopped(page, 0);
});

test('a stop pressed while the train leaves brings its wagon', async ({ page }) => {
	test.slow();
	await depart(page);
	await stops(page).nth(2).click();
	await stopped(page, 2);
	await expect(track(page).getByRole('link')).toHaveCount(site.links.length);
	await expect(wagon(page, site.links[2]!.id)).toBeFocused();
});

test('paused, nobody is left with an empty platform', async ({ page }) => {
	test.slow();
	await depart(page);
	await page.getByRole('button', { name: 'Pause motion' }).click();
	await expect(track(page)).not.toHaveAttribute('data-going');
	await expect(track(page).getByRole('link')).toHaveCount(site.links.length);
	await stopped(page, 0);
});

test('the footer links to the code with its stars', async ({ page }) => {
	await open(page);
	await expect(page.locator('footer a[href="https://github.com/mrluisfer/linktry"]')).toContainText(
		/\d+ stars/
	);
});
