import { expect, test, type Page } from '@playwright/test';
import { open } from './open';

const NOON_IN_MEXICO = '2026-12-29T18:00:00Z';
const JUST_BEFORE_SUNSET = '2026-12-30T00:59:30Z';

const sky = (page: Page) => page.locator('html');

async function choose(page: Page, theme: string) {
	await page.getByRole('button', { name: /^Theme/ }).click();
	await page.locator('#themes label', { hasText: theme }).click();
	await page.keyboard.press('Escape');
	await expect(page.locator('#themes')).toBeHidden();
}

test.describe('in Mexico', () => {
	test.use({ timezoneId: 'America/Mexico_City' });

	test('is day at noon, on the clock of the visitor', async ({ page }) => {
		await page.clock.setFixedTime(NOON_IN_MEXICO);
		await open(page);
		await expect(sky(page)).toHaveAttribute('data-sky', 'day');
		await expect(page.getByRole('button', { name: 'Theme: Auto' })).toBeVisible();
	});

	test('the sun sets while the page is open', async ({ page }) => {
		await page.clock.install({ time: JUST_BEFORE_SUNSET });
		await open(page);
		await expect(sky(page)).toHaveAttribute('data-sky', 'day');
		await page.clock.runFor(60_000);
		await expect(sky(page)).toHaveAttribute('data-sky', 'night');
	});

	test('a choice wins over the clock and is remembered', async ({ page }) => {
		await page.clock.setFixedTime(NOON_IN_MEXICO);
		await open(page);
		await choose(page, 'Dark');
		await expect(sky(page)).toHaveAttribute('data-sky', 'night');
		await page.reload();
		await expect(sky(page)).toHaveAttribute('data-sky', 'night');
		await expect(page.getByRole('button', { name: 'Theme: Dark' })).toBeVisible();
		await choose(page, 'Auto');
		await expect(sky(page)).toHaveAttribute('data-sky', 'day');
	});
});

test.describe('in Tokyo', () => {
	test.use({ timezoneId: 'Asia/Tokyo' });

	test('is night at that same moment', async ({ page }) => {
		await page.clock.setFixedTime(NOON_IN_MEXICO);
		await open(page);
		await expect(sky(page)).toHaveAttribute('data-sky', 'night');
	});
});

test('the system theme follows the device, also when it changes', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'dark' });
	await open(page);
	await choose(page, 'System');
	await expect(sky(page)).toHaveAttribute('data-sky', 'night');
	await page.emulateMedia({ colorScheme: 'light' });
	await expect(sky(page)).toHaveAttribute('data-sky', 'day');
});

test('the themes answer to the keyboard', async ({ page }) => {
	await open(page);
	await page.getByRole('button', { name: /^Theme/ }).focus();
	await page.keyboard.press('Enter');
	await page.getByRole('radio', { name: 'Auto' }).focus();
	await page.keyboard.press('ArrowLeft');
	await page.keyboard.press('ArrowLeft');
	await expect(page.getByRole('radio', { name: 'Dark' })).toBeChecked();
	await expect(sky(page)).toHaveAttribute('data-theme', 'dark');
	await page.keyboard.press('Escape');
	await expect(page.locator('#themes')).toBeHidden();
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
	await page.addInitScript(() => {
		Object.defineProperty(window, 'localStorage', {
			get() {
				throw new DOMException('blocked', 'SecurityError');
			}
		});
	});
	await open(page);
	await expect(sky(page)).toHaveAttribute('data-theme', 'auto');
	await page.getByRole('button', { name: 'Pause motion' }).click();
	await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
	await choose(page, 'Light');
	await expect(sky(page)).toHaveAttribute('data-sky', 'day');
	await choose(page, 'Dark');
	await expect(sky(page)).toHaveAttribute('data-sky', 'night');
	expect(errors).toEqual([]);
});
