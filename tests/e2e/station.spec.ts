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
		const seen = window as unknown as { farthest: number };
		seen.farthest = 0;
		const look = () => {
			const away = train.getBoundingClientRect().x - room.getBoundingClientRect().x;
			seen.farthest = Math.max(seen.farthest, away);
			requestAnimationFrame(look);
		};
		look();
	});
	await page.locator('nav[aria-label="Floors"] a[href="#b2"]').click();
	const farthest = () => page.evaluate(() => (window as unknown as { farthest: number }).farthest);
	await expect.poll(farthest).toBeGreaterThan(200);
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

test('every platform shows its logo in the window of its wagon', async ({ page }) => {
	await open(page, '/#b2');
	const logos = page.locator('[data-train] a [data-brand]');
	await expect(logos).toHaveCount(site.links.length);
	for (const logo of await logos.all())
		await expect
			.poll(() => logo.evaluate((image: HTMLImageElement) => image.naturalWidth))
			.toBeGreaterThan(0);
});

test('the footer links to the code with its stars', async ({ page }) => {
	await open(page);
	await expect(page.locator('footer a[href="https://github.com/mrluisfer/linktry"]')).toContainText(
		/\d+/
	);
});
