import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { open } from './open';

for (const [theme, sky] of [
	['light', 'day'],
	['dark', 'night']
] as const) {
	test(`no accessibility violations at ${sky}`, async ({ page }) => {
		await page.addInitScript((value) => localStorage.setItem('linktry-theme', value), theme);
		await open(page);
		await expect(page.locator('html')).toHaveAttribute('data-sky', sky);
		await page.getByRole('button', { name: /^Theme/ }).click();
		// While it comes in, the menu is half transparent and its colors are not the final ones.
		await page
			.locator('#themes')
			.evaluate((menu) => Promise.all(menu.getAnimations().map(({ finished }) => finished)));
		const { violations } = await new AxeBuilder({ page })
			.withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
			.analyze();
		const found = violations.flatMap(({ id, nodes }) =>
			nodes.map(({ target, failureSummary }) => `${id} ${target.join(' ')} ${failureSummary}`)
		);
		expect(found).toEqual([]);
	});
}

test('what a button shows is part of its name, so it answers to voice control', async ({
	page
}) => {
	await open(page);
	const { violations } = await new AxeBuilder({ page })
		.withRules(['label-content-name-mismatch'])
		.analyze();
	expect(violations.flatMap(({ nodes }) => nodes.map(({ html }) => html))).toEqual([]);
});
