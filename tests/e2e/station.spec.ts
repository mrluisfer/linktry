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

test('every platform shows its logo in the window of its wagon', async ({ page }) => {
	await open(page, '/#b2');
	const logos = page.locator('[data-train] a:not([aria-hidden]) [data-brand]');
	await expect(logos).toHaveCount(site.links.length);
	for (const logo of await logos.all())
		await expect
			.poll(() => logo.evaluate((image: HTMLImageElement) => image.naturalWidth))
			.toBeGreaterThan(0);
});

test('while it waits, the train shows that more wagons follow', async ({ playwright, baseURL }, {
	project
}) => {
	test.skip(project.name !== 'desktop', 'Only Chrome can be asked to show its scrollbars');
	const browser = await playwright.chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
	const page = await browser.newPage({
		baseURL,
		reducedMotion: 'reduce',
		viewport: { width: 1440, height: 900 }
	});
	await open(page, '/#b2');
	const bar = await page
		.locator('[data-train]')
		.evaluate((element: HTMLElement) => element.offsetHeight - element.clientHeight);
	await browser.close();
	expect(bar).toBeGreaterThanOrEqual(8);
});
