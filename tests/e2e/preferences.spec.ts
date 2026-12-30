import { expect, test } from '@playwright/test';
import { open } from './open';

const NOON = '2026-12-29T18:00:00Z';
const NIGHT = '2026-12-30T03:00:00Z';

test('follows the clock in Mexico, then remembers the choice', async ({ page }) => {
	await page.clock.setFixedTime(NIGHT);
	await open(page);
	await expect(page.locator('html')).toHaveAttribute('data-sky', 'night');
	await page.getByRole('button', { name: 'Switch day and night' }).click();
	await expect(page.locator('html')).toHaveAttribute('data-sky', 'day');
	await page.reload();
	await expect(page.locator('html')).toHaveAttribute('data-sky', 'day');
});

test('is day at noon in Mexico', async ({ page }) => {
	await page.clock.setFixedTime(NOON);
	await open(page);
	await expect(page.locator('html')).toHaveAttribute('data-sky', 'day');
});

test('starts paused with reduced motion and can be resumed', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await open(page);
	await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
	await page.getByRole('button', { name: 'Resume motion' }).click();
	await expect(page.locator('html')).toHaveAttribute('data-motion', 'running');
});

test('remembers the pause', async ({ page }) => {
	await open(page);
	await page.getByRole('button', { name: 'Pause motion' }).click();
	await page.reload();
	await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
	await expect(page.getByRole('button', { name: 'Resume motion' })).toBeVisible();
});

test('works with storage blocked', async ({ page }) => {
	const errors: Error[] = [];
	page.on('pageerror', (error) => errors.push(error));
	await page.clock.setFixedTime(NIGHT);
	await page.addInitScript(() => {
		Object.defineProperty(window, 'localStorage', {
			get() {
				throw new DOMException('blocked', 'SecurityError');
			}
		});
	});
	await open(page);
	await expect(page.locator('html')).toHaveAttribute('data-sky', 'night');
	await page.getByRole('button', { name: 'Pause motion' }).click();
	await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
	await page.getByRole('button', { name: 'Switch day and night' }).click();
	await expect(page.locator('html')).toHaveAttribute('data-sky', 'day');
	expect(errors).toEqual([]);
});
