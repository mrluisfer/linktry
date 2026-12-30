import { expect, test } from '@playwright/test';
import { site } from '../../content/site';
import { arrive, open } from './open';

test('the panel reaches every floor', async ({ page }) => {
	test.slow(); // Seven rides, one after another: about 14 s in Safari.
	await open(page);
	for (const id of ['f4', 'f3', 'f2', 'f1', 'b1', 'b2', 'rf']) {
		const button = page.locator(`nav[aria-label="Elevator"] a[href="#${id}"]`);
		await arrive(page);
		await button.click();
		await expect(button).toHaveAttribute('aria-current', 'true');
	}
});

test('the floor guide lists every floor and takes you there', async ({ page }) => {
	await open(page);
	const guide = page.locator('nav[aria-label="Floor guide"] a');
	await expect(guide).toHaveCount(6);
	await guide.filter({ hasText: 'Station' }).click();
	await expect(page.locator('#b2')).toBeInViewport();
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

	const panel = (await page.locator('nav[aria-label="Elevator"]').boundingBox())!;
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

test('the cabin closes its doors while moving', async ({ page }, info) => {
	test.skip(info.project.name !== 'desktop');
	await open(page);
	const cabin = page.locator('[data-cabin]');
	await expect(cabin).toHaveAttribute('data-doors', 'open');
	await page.mouse.wheel(0, 900);
	await expect(cabin).toHaveAttribute('data-doors', 'closed');
	await expect(cabin).toHaveAttribute('data-doors', 'open');
	await expect(cabin).toContainText('4F');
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
			const panel = document.querySelector('nav[aria-label=Elevator]')!;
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
