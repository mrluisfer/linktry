import { expect, test, type Page } from '@playwright/test';
import { arrive, open } from './open';

const picture = (page: Page) =>
	page.locator('[data-garden] canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());

async function visit(page: Page) {
	await open(page);
	await page.locator('[data-garden]').scrollIntoViewIfNeeded();
	await arrive(page);
	await expect(page.locator('[data-garden]')).toHaveAttribute('data-active');
}

test('the garden sways, and rests with the pause', async ({ page }) => {
	await visit(page);
	const first = await picture(page);
	await expect.poll(async () => (await picture(page)) !== first).toBe(true);

	await page.getByRole('button', { name: 'Pause motion' }).click();
	await expect(page.locator('[data-garden]')).not.toHaveAttribute('data-active');
	const rest = await picture(page);
	await page.waitForTimeout(400);
	expect((await picture(page)) === rest).toBe(true);
});

test('with reduced motion the garden is there, still', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await open(page);
	await page.locator('[data-garden]').scrollIntoViewIfNeeded();
	const painted = () =>
		page.locator('[data-garden] canvas').evaluate((canvas: HTMLCanvasElement) => {
			const { data } = canvas
				.getContext('2d')!
				.getImageData(0, 0, canvas.width, canvas.height * 0.75);
			return data.some((value) => value > 0);
		});
	await expect.poll(painted).toBe(true);
	const rest = await picture(page);
	await page.waitForTimeout(400);
	expect((await picture(page)) === rest).toBe(true);
});

test('a hand that goes by leaves petals on the grass', async ({ page }) => {
	test.slow(); // They take their time to fall.
	await visit(page);
	/** What is orange on the lawn, in CSS pixels: nothing that grows there is. */
	const fallen = () =>
		page.locator('[data-garden] canvas').evaluate((canvas: HTMLCanvasElement) => {
			const sharp = canvas.width / canvas.clientWidth;
			const top = canvas.height - 62 * sharp;
			const { data } = canvas
				.getContext('2d')!
				.getImageData(0, top, canvas.width, canvas.height - top);
			let count = 0;
			for (let i = 0; i < data.length; i += 4)
				if (data[i]! > 150 && data[i + 2]! < 110 && data[i]! > data[i + 1]! * 1.15) count++;
			return count / sharp ** 2;
		});
	const box = (await page.locator('[data-garden]').boundingBox())!;
	for (const y of [90, 120, 150, 120, 90]) {
		await page.mouse.move(0, box.y + y);
		await page.mouse.move(box.width - 1, box.y + y, { steps: 12 });
	}
	await expect.poll(fallen, { timeout: 25_000 }).toBeGreaterThan(200);
});

test('the garden never takes a click from what is below', async ({ page }) => {
	await visit(page);
	for (const link of await page.locator('footer a').all()) await link.click({ trial: true });
});
