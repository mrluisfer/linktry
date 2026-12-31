import { expect, test, type Locator } from '@playwright/test';
import { arrive, open } from './open';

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
		() => document.querySelector('[data-room=tea] [role=status]')?.textContent === 'Copied'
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
	await expect(page.locator('[data-room=tea]')).toContainText('mrluisfeer@gmail.com');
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

test('wherever it is touched, the card shows its other face, and straight', async ({ page }) => {
	test.slow(); // Twelve turns, and most of them have to land.
	await open(page, '/#f2');
	await arrive(page);
	const room = page.locator('[data-room=card]');
	const card = room.getByRole('button', { name: 'Turn the card over' });
	const { width, height } = (await card.boundingBox())!;
	/** One face looks up, nothing turned or mirrored, and the other one looks away. */
	const crooked = (face: number) =>
		room.locator('[data-card]').evaluate((el, face) => {
			const seen = [...el.children].map((child) =>
				[el, child]
					.map((of) => new DOMMatrix(getComputedStyle(of).transform))
					.reduce((all, one) => all.multiply(one))
			);
			const [up, down] = [seen[face]!, seen[1 - face]!];
			return Math.hypot(up.m11 - 1, up.m12, up.m13, up.m21, up.m22 - 1, up.m33 - 1, down.m33 + 1);
		}, face);
	const spots = [
		[0.88, 0.5],
		[0.5, 0.14],
		[0.12, 0.5],
		[0.5, 0.86],
		[0.86, 0.16]
	] as const;
	for (const [i, [x, y]] of spots.entries()) {
		await card.click({ position: { x: width * x, y: height * y } });
		const face = (i + 1) % 2;
		await expect(card).toHaveAttribute('aria-pressed', String(face === 1));
		await expect.poll(() => crooked(face)).toBeLessThan(0.02);
	}
	// In a hurry, without letting it land: it was on the back, and seven touches leave the front.
	for (let i = 0; i < 7; i++) {
		const [x, y] = spots[i % spots.length]!;
		await card.click({ position: { x: width * x, y: height * y }, delay: i * 12 });
	}
	await expect(card).toHaveAttribute('aria-pressed', 'false');
	await expect.poll(() => crooked(0)).toBeLessThan(0.02);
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

test('two cups talk, and the pot fills both when asked', async ({ page }) => {
	test.setTimeout(40_000);
	await open(page, '/#f2');
	const room = page.locator('[data-room=tea]');
	const pot = room.locator('[data-pot]');
	const x = (of: Locator) => of.evaluate((el) => el.getBoundingClientRect().left);
	const level = () =>
		room
			.locator('[data-tea]')
			.evaluateAll((teas) => teas.map((tea) => (tea as SVGGElement).getCTM()!.f));
	// While one speaks, the other drinks.
	const said = () =>
		room
			.locator('[data-word]')
			.evaluateAll((words) => words.findLastIndex((el) => getComputedStyle(el).opacity === '1'));
	const first = await said();
	const full = await level();
	await expect.poll(said, { timeout: 8000 }).not.toBe(first);
	await expect
		.poll(async () => Math.max(...(await level()).map((y, i) => y - full[i]!)), { timeout: 8000 })
		.toBeGreaterThan(3);

	const home = await x(pot);
	await room.getByRole('button', { name: 'Pour more tea' }).click();
	const cups = await room.locator('[data-cup]').all();
	for (const cup of cups) {
		const { x: left, width } = (await cup.boundingBox())!;
		await expect.poll(() => x(pot), { intervals: [50] }).toBeLessThan(left + width);
	}
	await expect(room.getByText('Two cups of tea, poured.')).toBeAttached({ timeout: 8000 });
	await expect.poll(() => x(pot)).toBeCloseTo(home, 0);
	for (const [i, y] of (await level()).entries()) expect(y).toBeCloseTo(full[i]!, 0);
});

test('with reduced motion they change the subject at once', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await open(page, '/#f2');
	const room = page.locator('[data-room=tea]');
	const words = room.locator('[data-word]');
	await expect(words.first()).toBeVisible();
	await expect(words.last()).toBeHidden();
	await room.getByRole('button', { name: 'Pour more tea' }).press('Enter');
	await expect(words.first()).toBeHidden();
	await expect(words.last()).toBeVisible();
	await expect(room.getByText('More tea, and more to talk about.')).toBeAttached();
});

test('the sea moves the boat, and both rest with the pause', async ({ page }) => {
	await open(page, '/#f2');
	const room = page.locator('[data-room=ship]');
	await room.scrollIntoViewIfNeeded();
	const look = () =>
		room.evaluate((el) => [
			el.querySelector<HTMLElement>('[data-swell]')!.style.clipPath,
			el.querySelector<SVGElement>('[data-boat]')!.style.transform
		]);
	const [sea, boat] = await look();
	await expect.poll(async () => (await look())[0]).not.toBe(sea);
	await expect.poll(async () => (await look())[1]).not.toBe(boat);
	await page.getByRole('button', { name: 'Pause motion' }).click();
	const still = await look();
	await page.waitForTimeout(400);
	expect(await look()).toEqual(still);
});
