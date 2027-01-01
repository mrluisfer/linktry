import { expect, test } from '@playwright/test';
import { open } from './open';

test('the building comes down to the lawn, and no sunflower reaches its sign', async ({ page }) => {
	await open(page);
	const edges = await page.evaluate(() => {
		const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
		const sign = [...document.querySelectorAll('footer p, footer a')].map(
			(part) => part.getBoundingClientRect().bottom
		);
		return {
			building: box('main').bottom,
			exit: box('[data-exit]').toJSON() as DOMRect,
			garden: box('[data-garden]').toJSON() as DOMRect,
			sign: Math.max(...sign)
		};
	});
	expect(edges.exit.top).toBeCloseTo(edges.building, 0);
	// Of the garden, the last 64 px are lawn.
	expect(edges.exit.bottom).toBeGreaterThanOrEqual(edges.garden.bottom - 64);
	expect(edges.exit.bottom).toBeLessThan(edges.garden.bottom);
	expect(edges.sign).toBeLessThan(edges.garden.top - 5);
});

test('the sign says where the visitor is, and its exits lead on', async ({ page }) => {
	await open(page);
	const footer = page.locator('footer');
	await expect(footer.getByText('Last stop.')).toBeVisible();
	await expect(footer.getByText('Thanks for visiting.')).toBeVisible();
	const exits = footer.getByRole('link');
	await expect(exits).toHaveCount(2);
	await expect(exits.first()).toHaveAccessibleName(/Exit 1 See the code \d+ stars$/);
	await expect(exits.last()).toHaveAccessibleName(/Exit 2 Credits$/);
	await expect(exits.last()).toHaveAttribute('href', /CREDITS\.md$/);
	for (const exit of await exits.all()) {
		const { width, height } = (await exit.boundingBox())!;
		expect(Math.min(width, height)).toBeGreaterThanOrEqual(44);
	}
});
