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

/** The sign of the roof: whose building it is, and that the visitor is welcome. */
async function readSign(page: Page) {
	const sign = page.locator('#rf [data-sign]');
	await expect(page.locator('h1')).toHaveText(site.name);
	await expect(page.locator('h1')).toBeInViewport({ ratio: 1 });
	await expect(sign.getByText(site.welcome.en, { exact: true })).toBeInViewport({ ratio: 1 });
	const lanterns = sign.locator('svg text');
	expect((await lanterns.allTextContents()).join('')).toBe(site.welcome.jp);
	for (const lantern of await lanterns.all()) await expect(lantern).toBeInViewport({ ratio: 1 });
}

test('the sign of the roof is on the first screen, over the building', async ({ page }) => {
	await open(page);
	await readSign(page);
	const sign = (await page.locator('#rf [data-sign]').boundingBox())!;
	const building = (await page.locator('main').boundingBox())!;
	expect(sign.x).toBeGreaterThanOrEqual(0);
	expect(sign.x + sign.width).toBeLessThanOrEqual(page.viewportSize()!.width);
	expect(sign.y + sign.height).toBeLessThan(building.y);
});

test('the page does not bounce at its ends, where the bare wall would cut the sky', async ({
	page
}) => {
	await open(page);
	const pulled = await page.evaluate(
		() => getComputedStyle(document.documentElement).overscrollBehaviorY
	);
	expect(pulled).toBe('none');
});

test('the branches come up from behind the roof, one on each side, and never go in front of the sign', async ({
	page
}) => {
	await open(page);
	const places = await page.evaluate(() => {
		const layer = (element: Element) => Number(getComputedStyle(element).zIndex) || 0;
		const sign = document.querySelector('#rf [data-sign]')!;
		const { left, right, bottom } = sign.getBoundingClientRect();
		return [...document.querySelectorAll('#rf [data-bough]')]
			.filter((bough) => bough.getClientRects().length > 0)
			.map((bough) => {
				const box = bough.getBoundingClientRect();
				return {
					behind: layer(bough) < 0 && layer(sign) > 0,
					// Its lower end is under the ridge, on which the sign stands.
					born: box.bottom > bottom + 20,
					side: box.left + box.width / 2 < (left + right) / 2 ? 'left' : 'right'
				};
			});
	});
	expect(places).toEqual([
		{ behind: true, born: true, side: 'left' },
		{ behind: true, born: true, side: 'right' }
	]);
});

test('while the moon is high, neither the sign nor the branches cover it', async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem('linktry-theme', 'dark'));
	await open(page);
	// From a sixth to five sixths of its way: see isHigh().
	for (const arc of [1 / 6, 0.3, 0.5, 0.7, 5 / 6]) {
		const covered = await page.evaluate(async (arc) => {
			const root = document.documentElement;
			root.style.setProperty('--arc', String(arc));
			await new Promise(requestAnimationFrame);
			await Promise.all(root.getAnimations().map(({ finished }) => finished));
			const moon = document.querySelector('[data-moon]')!.getBoundingClientRect();
			const sign = document.querySelector('#rf [data-sign]')!.getBoundingClientRect();
			const middle = { x: moon.x + moon.width / 2, y: moon.y + moon.height / 2 };
			const blossoms = [...document.querySelectorAll('#rf [data-bough] use')].filter((one) => {
				const { x, y, width, height } = one.getBoundingClientRect();
				// The branches of the other sizes of window are not on the page.
				if (width === 0) return false;
				const away = Math.hypot(x + width / 2 - middle.x, y + height / 2 - middle.y);
				return away < moon.width * 0.45 + width / 2;
			});
			if (blossoms.length > 0) return blossoms.length;
			const wood = [...document.querySelectorAll<SVGPathElement>('#rf [data-bough] svg > path')];
			return Array.from({ length: 16 }, (_, i) => (i / 8) * Math.PI).filter((angle) => {
				const x = moon.x + (moon.width / 2) * (1 + Math.cos(angle) * 0.9);
				const y = moon.y + (moon.height / 2) * (1 + Math.sin(angle) * 0.9);
				return (
					(x > sign.left && x < sign.right && y > sign.top) ||
					wood.some((shape) =>
						shape.isPointInFill(new DOMPoint(x, y).matrixTransform(shape.getScreenCTM()!.inverse()))
					)
				);
			}).length;
		}, arc);
		expect(covered, `at ${arc.toFixed(2)} of its way`).toBe(0);
	}
});

test.describe('without JavaScript', () => {
	test.use({ javaScriptEnabled: false });
	test('the sign of the roof says the same', async ({ page }) => {
		await page.goto('/');
		await readSign(page);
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
