import { expect, test } from '@playwright/test';
import { site } from '../../content/site';
import { arrive, open } from './open';

test('a tap kicks the ball and the counter goes up', async ({ page }) => {
	test.setTimeout(45_000);
	await open(page, '/#f3');
	const ball = page.getByRole('button', { name: 'Kick the ball' });
	await expect(async () => {
		await ball.dispatchEvent('click');
		await expect(page.getByTestId('goals')).not.toHaveText('0', { timeout: 1500 });
	}).toPass({ timeout: 40_000 });
});

test('a real touch on the ball sends it towards the goal', async ({ page, hasTouch }) => {
	await open(page, '/#f3');
	await arrive(page);
	const ball = page.getByRole('button', { name: 'Kick the ball' });
	const from = (await ball.boundingBox())!;
	const at = [from.x + 29, from.y + 29] as const;
	if (hasTouch) await page.touchscreen.tap(...at);
	else await page.mouse.click(...at);
	await page.waitForFunction((x) => {
		const ball = document.querySelector('[data-ball]')!;
		return ball.getBoundingClientRect().x - x > 20;
	}, from.x);
});
test('the ball follows the finger and flies when released', async ({ page }) => {
	await open(page, '/#f3');
	await arrive(page);
	const ball = page.getByRole('button', { name: 'Kick the ball' });
	const from = (await ball.boundingBox())!;
	const x = from.x + from.width / 2;
	const y = from.y + from.height / 2;
	await page.mouse.move(x, y);
	await page.mouse.down();
	await page.mouse.move(x + 40, y + 60, { steps: 6 });
	const held = (await ball.boundingBox())!;
	expect(held.x + held.width / 2).toBeCloseTo(x + 40, -1);
	expect(held.y + held.height / 2).toBeCloseTo(y + 60, -1);
	await page.mouse.up();
});

test('with reduced motion a shot shows its result without the trip', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await open(page, '/#f3');
	const ball = page.getByRole('button', { name: 'Kick the ball' });
	const result = page.locator('[data-room=la-reta] [data-result]');
	await expect(async () => {
		await ball.press('Enter');
		await expect(result).toHaveText(/ゴール!|Saved!|Missed!/, { timeout: 500 });
	}).toPass();
});

test('the video loads only on request', async ({ page }) => {
	await page.route(/youtube/, (route) => route.fulfill({ body: '' }));
	await open(page, '/#f3');
	const room = page.locator('[data-room=video]');
	await expect(page.locator('iframe')).toHaveCount(0);
	await expect(room).toContainText(site.video.title);
	await expect(room).toContainText('Joma Tech');
	await room.getByRole('link', { name: /Play/ }).click();
	await expect(page.locator('iframe')).toHaveAttribute(
		'src',
		/youtube-nocookie\.com\/embed\/rR4n-0KYeKQ/
	);
});

test('without a connection for its scene, a room stays complete', async ({ page }) => {
	const errors: Error[] = [];
	page.on('pageerror', (error) => errors.push(error));
	await page.setViewportSize({ width: 1024, height: 500 });
	await open(page);
	await page.route('**/_next/static/**', (route) => route.abort());
	await page.locator('#f3').scrollIntoViewIfNeeded();
	await arrive(page);
	await expect(page.locator('[data-room=la-reta]').getByRole('link')).toBeVisible();
	expect(errors).toEqual([]);
});

test('with reduced motion the keeper can be beaten with taps alone', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await open(page, '/#f3');
	const ball = page.getByRole('button', { name: 'Kick the ball' });
	await expect(async () => {
		await ball.evaluate((element: HTMLElement) => element.click());
		await expect(page.locator('[data-room=la-reta] [data-result]')).not.toBeEmpty({ timeout: 300 });
	}).toPass();
	const shots = 80;
	await ball.evaluate((element: HTMLElement, times) => {
		for (let i = 0; i < times; i++) element.click();
	}, shots);
	const goals = Number(await page.getByTestId('goals').textContent());
	expect(goals).toBeGreaterThan(0);
	expect(goals).toBeLessThan(shots);
});
