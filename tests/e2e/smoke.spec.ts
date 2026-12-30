import { expect, test } from '@playwright/test';

test('serves the page with the name as its only h1', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Luis Alvarez');
});
