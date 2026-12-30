import { expect, test } from '@playwright/test';
import { site } from '../../content/site';
import { open } from './open';

test('picking a can shows its project', async ({ page }) => {
	await open(page, '/#f1');
	const shop = page.locator('[data-room=vending]');
	await expect(shop.getByRole('heading', { name: 'Monfly' })).toBeVisible();
	await shop.getByRole('button', { name: 'La Reta' }).click();
	await expect(shop.getByRole('heading', { name: 'La Reta' })).toBeVisible();
	await expect(shop.getByRole('heading', { name: 'Monfly' })).toBeHidden();
	await expect(shop.getByRole('button', { name: 'La Reta' })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
	await expect(shop.getByRole('link', { name: /Open project/ })).toHaveAttribute(
		'href',
		'https://la-reta-credix.vercel.app/'
	);
});

test('the can falls to the tray, also when you change your mind halfway', async ({ page }) => {
	await open(page, '/#f1');
	const shop = page.locator('[data-room=vending]');
	const fallen = shop.locator('[data-tray] [data-can]');
	await expect(async () => {
		await shop.getByRole('button', { name: 'Cusana' }).click();
		await shop.getByRole('button', { name: 'nvim' }).click();
		await expect(fallen).toHaveCount(1, { timeout: 500 });
	}).toPass();
	await expect(fallen).toHaveAttribute('data-can', 'nvim');
	await expect(shop.getByRole('heading', { name: 'nvim' })).toBeVisible();
	await expect
		.poll(async () => {
			const tray = (await shop.locator('[data-tray]').boundingBox())!;
			const can = (await fallen.boundingBox())!;
			return can.y + can.height / 2 > tray.y;
		})
		.toBe(true);
});

test('every project is in the HTML', async ({ request }) => {
	const html = await (await request.get('/')).text();
	for (const project of site.projects) expect(html).toContain(project.summary);
});
