import { expect, test, type Page } from '@playwright/test';
import { arrive, open } from './open';

const rail = (page: Page) => page.locator('[data-scroll-bar]');
const bar = (page: Page) => rail(page).locator('div');
const top = async (page: Page) => (await bar(page).boundingBox())!.y;
/** Where it is once it is ready for a hand: until then it has no height. */
async function ready(page: Page) {
	await open(page);
	await expect.poll(async () => (await bar(page).boundingBox())?.height).toBeGreaterThan(0);
	return (await bar(page).boundingBox())!;
}
const scrolled = (page: Page) => page.evaluate(() => scrollY);
const jump = (page: Page, to: number) =>
	page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), to);

test.describe('with a mouse', () => {
	// So that the Safari of a computer is here too, and not only the one of a phone.
	test.use({ isMobile: false, hasTouch: false, viewport: { width: 1280, height: 800 } });

	test('it goes over the page, from the top to the end, and the browser shows no other', async ({
		page
	}) => {
		await ready(page);
		const ends = await page.evaluate(() => ({
			beside: innerWidth - document.documentElement.clientWidth,
			theirs: getComputedStyle(document.documentElement).scrollbarWidth,
			last: document.documentElement.scrollHeight - innerHeight
		}));
		expect(ends).toMatchObject({ beside: 0, theirs: 'none' });
		await expect.poll(() => top(page)).toBeCloseTo(3, 0);
		await jump(page, ends.last);
		await expect
			.poll(async () => {
				const { y, height } = (await bar(page).boundingBox())!;
				return 800 - y - height;
			})
			.toBeCloseTo(3, 0);
	});

	test('a hand takes it, and the page goes along', async ({ page }) => {
		const { x, y, width, height } = await ready(page);
		const last = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
		await page.mouse.move(x + width / 2, y + 20);
		await page.mouse.down();
		await expect(rail(page)).toHaveAttribute('data-held');
		// It stays in the hand also when the hand leaves the rail.
		await page.mouse.move(x - 200, y + 20 + 250, { steps: 5 });
		await expect.poll(async () => Math.abs((await top(page)) - y - 250)).toBeLessThan(2);
		expect(await scrolled(page)).toBeCloseTo((250 / (794 - height)) * last, -1);
		await page.mouse.up();
		await expect(rail(page)).not.toHaveAttribute('data-held');
		const there = await scrolled(page);
		await page.mouse.move(x - 200, y + 20, { steps: 3 });
		expect(await scrolled(page)).toBe(there);
	});

	test('a click on its rail brings the page there', async ({ page }) => {
		const { x, width, height } = await ready(page);
		await page.mouse.click(x + width / 2, 500);
		await expect.poll(async () => Math.abs((await top(page)) + height / 2 - 500)).toBeLessThan(2);
		await arrive(page);
		expect(await scrolled(page)).toBeGreaterThan(1000);
	});

	test('what has the focus keeps it', async ({ page }) => {
		const { x, y } = await ready(page);
		const button = page.getByRole('button', { name: 'Pause motion' });
		await button.focus();
		await page.mouse.click(x + 8, y + 20);
		await expect(button).toBeFocused();
	});

	test('with forced colors it leaves its place to the one of the system', async ({
		page,
		browserName
	}) => {
		test.skip(browserName === 'webkit', 'Safari has no forced colors');
		await page.emulateMedia({ forcedColors: 'active' });
		await open(page);
		await expect(rail(page)).toBeHidden();
		// The Firefox of the tests hides every bar, also on an empty page.
		if (browserName === 'firefox') return;
		const theirs = await page.evaluate(
			() => getComputedStyle(document.documentElement).scrollbarWidth
		);
		expect(theirs).toBe('thin');
	});
});

test('with a finger there is only the one of the system', async ({ page, hasTouch }) => {
	test.skip(!hasTouch);
	await open(page);
	await expect(rail(page)).toBeHidden();
});
