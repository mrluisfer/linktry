import { expect, test } from '@playwright/test';
import { site } from '../../content/site';
import { arrive, open } from './open';

test('photos move with the button and let the page scroll', async ({ page }) => {
	await open(page, '/#b1');
	const top = page.locator('[data-room=photos] [data-top=true]');
	const next = page.getByRole('button', { name: 'Next photo' });
	const seen = [];
	for (let i = 0; i < site.photos.length; i++) {
		const alt = (await top.locator('img').getAttribute('alt'))!;
		seen.push(alt);
		await next.click();
		await expect(top.locator('img')).not.toHaveAttribute('alt', alt);
	}
	expect(seen).toEqual(site.photos.map((photo) => photo.alt));
	await expect(top.locator('img')).toHaveAttribute('alt', site.photos[0]!.alt);
	expect(await top.evaluate((el) => getComputedStyle(el).touchAction)).toBe('pan-y');
});

test('a short drag brings the photo back and a long one passes it', async ({ page }) => {
	await open(page, '/#b1');
	await arrive(page);
	const top = page.locator('[data-room=photos] [data-top=true]');
	const first = site.photos[0]!.alt;
	const drag = async (distance: number) => {
		const box = (await top.boundingBox())!;
		const x = box.x + box.width / 2;
		const y = box.y + box.height / 2;
		await page.mouse.move(x, y);
		await page.mouse.down();
		for (let i = 1; i <= 8; i++) {
			await page.mouse.move(x + (distance * i) / 8, y);
			await page.waitForTimeout(30);
		}
		await page.waitForTimeout(150);
		await page.mouse.up();
	};
	await drag(35);
	await expect(top.locator('img')).toHaveAttribute('alt', first);
	await expect(async () => {
		await drag(130);
		await expect(top.locator('img')).not.toHaveAttribute('alt', first, { timeout: 800 });
	}).toPass();
});

test('the stage announces the playlist', async ({ page }) => {
	await open(page, '/#b1');
	const stage = page.locator('[data-room=stage]');
	await expect(stage.getByRole('heading')).toHaveText('Tonight: 1,580 songs');
	await expect(stage.locator('[lang=es]')).toHaveText(site.music.line);
	await expect(stage.getByRole('link', { name: 'Listen on Spotify' })).toHaveAttribute(
		'href',
		site.music.url
	);
});
