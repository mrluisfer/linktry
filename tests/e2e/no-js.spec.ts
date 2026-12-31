import { expect, test } from '@playwright/test';
import { site } from '../../content/site';

test.use({ javaScriptEnabled: false });

test('everything is readable without JavaScript', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
	const shop = page.locator('[data-room=vending]');
	for (const { name, url } of site.projects) {
		await expect(shop.getByRole('heading', { name, exact: true })).toBeVisible();
		await expect(shop.locator(`a[href="${url}"]`)).toBeVisible();
	}
	for (const { url } of site.links) {
		await expect(page.locator(`a[href="${url}"]`).first()).toBeAttached();
	}
});

test('without JavaScript no project covers the next room', async ({ page }) => {
	await page.goto('/');
	const bottom = async (selector: string) => {
		const box = (await page.locator(selector).last().boundingBox())!;
		return box.y + box.height;
	};
	const live = (await page.locator('#b1').boundingBox())!;
	expect(await bottom('[data-project]')).toBeLessThanOrEqual(live.y);
});

test('without JavaScript every wagon of the train can be reached', async ({ page }) => {
	await page.goto('/');
	for (const { url } of site.links) {
		await page.locator(`[data-train] a[href="${url}"]`).click({ trial: true });
	}
});

test('without JavaScript a stop on the map brings its wagon', async ({ page }) => {
	await page.goto('/');
	const { id, label } = site.links.at(-1)!;
	const wagon = page.locator(`#wagon-${id}`);
	await expect(wagon).not.toBeInViewport({ ratio: 0.9 });
	await page.getByRole('navigation', { name: 'Line map' }).getByText(label).click();
	await expect(wagon).toBeInViewport({ ratio: 0.9 });
});
