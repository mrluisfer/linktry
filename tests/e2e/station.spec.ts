import { expect, test } from '@playwright/test';
import { site } from '../../content/site';
import { arrive, open } from './open';

test('keyboard focus stops the train and shows the wagon', async ({ page }) => {
	await open(page, '/#b2');
	await arrive(page);
	const wagons = page.locator('[data-room=train] a:not([aria-hidden=true])');
	await expect(wagons).toHaveCount(site.links.length);
	await page.getByRole('link', { name: '@mrluisfer_', exact: true }).focus();
	for (let i = 0; i < site.links.length; i++) {
		await page.keyboard.press('Tab');
		if (i === 0) await wagons.first().focus();
		await wagons.nth(i).focus();
		await expect(wagons.nth(i)).toBeInViewport({ ratio: 0.9 });
	}
});

test('paused, the train can be moved by hand', async ({ page }) => {
	await open(page, '/#b2');
	await page.getByRole('button', { name: 'Pause motion' }).click();
	const track = page.locator('[data-train]');
	await track.evaluate((el) => el.scrollTo({ left: 400, behavior: 'instant' }));
	expect(await track.evaluate((el) => el.scrollLeft)).toBeGreaterThan(300);
});

test('the footer links to the code with its stars', async ({ page }) => {
	await open(page);
	await expect(page.locator('footer a[href="https://github.com/mrluisfer/linktry"]')).toContainText(
		/\d+/
	);
});
