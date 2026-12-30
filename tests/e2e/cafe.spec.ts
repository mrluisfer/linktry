import { expect, test } from '@playwright/test';
import { open } from './open';

test('copies the address and says so', async ({ page }) => {
	await page.addInitScript(() => {
		Object.defineProperty(navigator, 'clipboard', {
			value: {
				writeText: async (text: string) => {
					document.documentElement.dataset.copied = text;
				}
			}
		});
	});
	await open(page, '/#f2');
	const thanks = page.waitForFunction(
		() => document.querySelector('[data-room=coffee] [role=status]')?.textContent === 'Copied'
	);
	await page.getByRole('button', { name: 'Copy address' }).click();
	await thanks;
	await expect(page.locator('html')).toHaveAttribute('data-copied', 'mrluisfeer@gmail.com');
	await expect(page.getByRole('button', { name: 'Copy address' })).toBeVisible();
});

test('shows the address when the browser refuses to copy', async ({ page }) => {
	await page.addInitScript(() => {
		Object.defineProperty(navigator, 'clipboard', {
			value: { writeText: () => Promise.reject(new Error('denied')) }
		});
	});
	await open(page, '/#f2');
	await page.getByRole('button', { name: 'Copy address' }).click();
	await expect(page.locator('[data-room=coffee]')).toContainText('mrluisfeer@gmail.com');
});

test('the card turns over and LinkedIn stays reachable', async ({ page }) => {
	await open(page, '/#f2');
	const card = page.getByRole('button', { name: 'Turn the card over' });
	await card.click();
	await expect(card).toHaveAttribute('aria-pressed', 'true');
	await expect(page.locator('[data-room=card] a[href*="linkedin.com"]')).toBeVisible();
	await expect
		.poll(() =>
			page
				.locator('[data-room=card] [data-card]')
				.evaluate((el) => Math.round(new DOMMatrix(getComputedStyle(el).transform).a))
		)
		.toBe(-1);
});

test('with reduced motion the card changes sides at once', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await open(page, '/#f2');
	const card = page.getByRole('button', { name: 'Turn the card over' });
	await card.click();
	await expect(card).toHaveAttribute('aria-pressed', 'true');
	// Without the spring there is nothing in between: either one side or the other.
	const sides = await page.locator('[data-room=card] [data-card]').evaluate(async (el) => {
		const seen = new Set<number>();
		for (let frame = 0; frame < 30 && !seen.has(-1); frame++) {
			seen.add(new DOMMatrix(getComputedStyle(el).transform).a);
			await new Promise(requestAnimationFrame);
		}
		return [...seen];
	});
	expect(sides.at(-1)).toBe(-1);
	expect(sides.every((side) => Math.abs(side) === 1)).toBe(true);
});
