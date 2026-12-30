import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { open } from './open';

for (const sky of ['day', 'night'] as const) {
	test(`no accessibility violations at ${sky}`, async ({ page }) => {
		await page.addInitScript((value) => localStorage.setItem('linktry-sky', value), sky);
		await open(page);
		await expect(page.locator('html')).toHaveAttribute('data-sky', sky);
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
