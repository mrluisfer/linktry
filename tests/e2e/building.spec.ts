import { expect, test, type Page } from '@playwright/test';
import { site } from '../../content/site';
import { arrive, open } from './open';

test('the panel reaches every floor', async ({ page }) => {
	test.slow(); // Seven trips, one after another: about 14 s in Safari.
	await open(page);
	for (const id of ['f4', 'f3', 'f2', 'f1', 'b1', 'b2', 'rf']) {
		const button = page.locator(`nav[aria-label="Floors"] a[href="#${id}"]`);
		await arrive(page);
		await button.click();
		await expect(button).toHaveAttribute('aria-current', 'true');
	}
});

const GUIDE = 'nav[aria-label="Floor guide"]';

/** The signs of the antenna that are out: the whole sign shows, left of its circle. */
async function unfolded(page: Page) {
	return page.locator(`${GUIDE} [data-stop-sign]`).evaluateAll((stops) =>
		stops.flatMap((stop, i) => {
			const drawer = stop.querySelector(':scope > :last-child')!.getBoundingClientRect();
			const sign = stop.querySelector(':scope > :last-child > *')!.getBoundingClientRect();
			if (sign.left >= drawer.right) return [];
			return [{ i, whole: sign.left >= 0 && sign.right < stop.getBoundingClientRect().left }];
		})
	);
}

test('the antenna shows only its circles until one is pointed at', async ({ page, isMobile }) => {
	await open(page);
	const stops = page.locator(`${GUIDE} [data-stop-sign]`);
	await expect(stops).toHaveCount(7);
	expect(await unfolded(page)).toEqual([]);

	await expect(stops.first()).toContainText(site.hello);
	for (const [i, { sign, name, jp }] of site.floors.entries()) {
		for (const part of [sign, ...name.split(': '), jp])
			await expect(stops.nth(i + 1)).toContainText(part);
	}

	for (let i = 0; i < 7; i++) {
		const box = (await stops.nth(i).boundingBox())!;
		expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
		if (isMobile) await stops.nth(i).tap();
		else await stops.nth(i).hover();
		await expect.poll(() => unfolded(page)).toEqual([{ i, whole: true }]);
	}
	expect(page.url()).not.toContain('#');

	if (isMobile) await page.locator('h1').tap();
	else await page.mouse.move(5, 5);
	await expect.poll(() => unfolded(page)).toEqual([]);
});

test('the arm of a sign starts where its border ends', async ({ page }) => {
	await open(page);
	const over = await page.locator(`${GUIDE} [data-stop-sign]`).evaluateAll((stops) =>
		stops.map((stop) => {
			const sign = stop.querySelector<HTMLElement>(':scope > span:last-child > span')!;
			const arm = parseFloat(getComputedStyle(sign, '::after').left) + sign.clientLeft;
			return Math.abs(Math.round(sign.offsetWidth - arm));
		})
	);
	// While a sign slides its arm is painted over it: it would cross the border.
	expect(over).toEqual([0, 0, 0, 0, 0, 0, 0]);
});

test('a floor on the antenna takes you there: a click, or a second tap', async ({
	page,
	isMobile
}) => {
	await open(page);
	const station = page.locator(`${GUIDE} a`).filter({ hasText: 'Station' });
	if (isMobile) {
		await station.tap();
		await expect(station).toHaveAttribute('data-open');
		await station.tap();
	} else await station.click();
	await expect(page.locator('#b2')).toBeInViewport();
});

test('the antenna answers to the keyboard', async ({ page }) => {
	await open(page);
	const me = page.locator(`${GUIDE} button`);
	await page.keyboard.press('Tab');
	await me.focus();
	await expect(me).toHaveAttribute('aria-expanded', 'true');
	await expect.poll(() => unfolded(page)).toEqual([{ i: 0, whole: true }]);
	await page.keyboard.press('Escape');
	await expect(me).toHaveAttribute('aria-expanded', 'false');
	await expect.poll(() => unfolded(page)).toEqual([]);
	await page.keyboard.press('Enter');
	await expect(me).toHaveAttribute('aria-expanded', 'true');

	const studio = page.locator(`${GUIDE} a`).first();
	await studio.focus();
	await expect.poll(() => unfolded(page)).toEqual([{ i: 1, whole: true }]);
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/#f4$/);
});

test.describe('without JavaScript', () => {
	test.use({ javaScriptEnabled: false });
	test('the signs of the antenna are already out', async ({ page }) => {
		await page.goto('/');
		for (const { name } of site.floors) {
			await expect(
				page.locator(GUIDE).getByText(name.split(': ')[0]!, { exact: true })
			).toBeInViewport({ ratio: 0 });
		}
		expect(await unfolded(page)).toHaveLength(7);
	});
});

test('every room is on the page with a working destination', async ({ page }) => {
	await open(page);
	await expect(page.locator('[data-room]')).toHaveCount(15);
	for (const { url } of [...site.links, ...site.projects]) {
		await expect(page.locator(`a[href="${url}"]`).first()).toBeAttached();
	}
	await expect(page.locator('a[href="mailto:mrluisfeer@gmail.com"]')).toBeVisible();
});

test('nothing overflows or is cut at 320 px', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 640 });
	await open(page);
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

	const panel = (await page.locator('nav[aria-label="Floors"]').boundingBox())!;
	expect(panel.x).toBeGreaterThanOrEqual(0);
	expect(panel.x + panel.width).toBeLessThanOrEqual(320);

	const cut = await page.locator('[data-room]').evaluateAll((rooms) =>
		rooms.flatMap((room) => {
			const box = room.getBoundingClientRect();
			return [...room.querySelectorAll('[data-caption] > *')]
				.filter((element) => element.getClientRects().length > 0)
				.filter((element) => {
					const inner = element.getBoundingClientRect();
					return (
						element.scrollWidth > element.clientWidth + 1 ||
						inner.top < box.top ||
						inner.bottom > box.bottom ||
						inner.right > box.right
					);
				})
				.map((element) => `${room.getAttribute('data-room')}: ${element.textContent}`);
		})
	);
	expect(cut).toEqual([]);
});

for (const zoomed of [false, true]) {
	test(`the panel never covers what has the focus${zoomed ? ' at 400 % zoom' : ''}`, async ({
		page
	}) => {
		if (zoomed) await page.setViewportSize({ width: 320, height: 256 });
		await open(page);
		await page.addStyleTag({ content: 'html { scroll-behavior: auto !important; }' });
		await page.keyboard.press('Tab');
		const covered = await page.evaluate(async () => {
			const names: string[] = [];
			const panel = document.querySelector('nav[aria-label=Floors]')!;
			const frame = () => new Promise(requestAnimationFrame);
			for (const element of document.querySelectorAll<HTMLElement>(
				'main :is(a, button):not([tabindex="-1"]), footer a'
			)) {
				if (element.getClientRects().length === 0) continue;
				element.focus();
				await frame();
				await frame();
				const text = document.createRange();
				text.selectNodeContents(element);
				const inside = text.getBoundingClientRect();
				const box = inside.height > 0 ? inside : element.getBoundingClientRect();
				const bar = panel.getBoundingClientRect();
				const apart =
					box.bottom <= bar.top ||
					box.top >= bar.bottom ||
					box.right <= bar.left ||
					box.left >= bar.right;
				if (!apart) names.push(element.textContent.trim() || element.ariaLabel || '?');
			}
			return names;
		});
		expect(covered).toEqual([]);
	});
}
