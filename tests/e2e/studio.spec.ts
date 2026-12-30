import { expect, test } from '@playwright/test';
import { open } from './open';

test('the cat answers to touch and keyboard', async ({ page }) => {
	await open(page, '/#f4');
	const cat = page.getByRole('button', { name: 'Pet the cat' });
	const meow = page.getByText('ニャー');
	await cat.click();
	await expect(meow).toBeVisible();
	await expect(meow).toBeHidden();
	await cat.press('Enter');
	await expect(meow).toBeVisible();
});

test('the terminal types on its own and rests with the pause', async ({ page }) => {
	await open(page, '/#f4');
	const terminal = page.locator('[data-terminal]');
	const before = await terminal.textContent();
	await expect(terminal).not.toHaveText(before!);
	await page.getByRole('button', { name: 'Pause motion' }).click();
	const paused = await terminal.textContent();
	await page.waitForTimeout(600);
	expect(await terminal.textContent()).toBe(paused);
});

test('one window per day, described in words', async ({ page }) => {
	await open(page, '/#f4');
	const tower = page.locator('[data-room=github]');
	await expect(tower.locator('[data-level]')).toHaveCount(135);
	await expect(tower).toContainText(/\d+ neighbors follow along/);
});

test('the blinds open to show the portfolio', async ({ page, isMobile }) => {
	await open(page, '/#f4');
	const room = page.locator('[data-room=portfolio]');
	const slat = room.locator('[data-slat]').first();
	const height = () => slat.evaluate((el) => el.getBoundingClientRect().height);
	const closed = await height();
	if (isMobile) await room.evaluate((el) => el.scrollIntoView({ block: 'center' }));
	else await room.hover();
	await expect.poll(height).toBeLessThan(closed / 3);
});

test('the bars sort themselves', async ({ page }) => {
	await open(page, '/#f4');
	const bars = page.locator('[data-room=leetcode] [data-bar]');
	await bars.first().scrollIntoViewIfNeeded();
	await expect
		.poll(
			() =>
				bars.evaluateAll((all) => {
					const tops = all.map((bar) => bar.getBoundingClientRect().top);
					return tops.every((top, i) => i === 0 || top < tops[i - 1]!);
				}),
			{ intervals: [100], timeout: 8000 }
		)
		.toBe(true);
});
