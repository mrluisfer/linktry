import { expect, test, type Locator, type Page } from '@playwright/test';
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
	test.setTimeout(90_000); // Twelve turns, and most of them have to land.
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
	// Two seconds in a real browser. Headless Safari draws six frames in each one, and takes up to nine.
	const lands = (face: number) =>
		expect.poll(() => crooked(face), { timeout: 15_000 }).toBeLessThan(0.02);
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
		await lands(face);
	}
	// In a hurry, without letting it land: it was on the back, and seven touches leave the front.
	for (let i = 0; i < 7; i++) {
		const [x, y] = spots[i % spots.length]!;
		await card.click({ position: { x: width * x, y: height * y }, delay: i * 12 });
	}
	await expect(card).toHaveAttribute('aria-pressed', 'false');
	await lands(0);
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

type Spot = readonly [x: number, y: number];

/** Opens the building with the card in the middle of the window: on a phone it is far below its sign. */
async function openCard(page: Page) {
	await open(page, '/#f2');
	await arrive(page);
	await page
		.locator('[data-room=card]')
		.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
	await arrive(page);
}

/** The card, and what a hand does on it. A place of the card goes from its center, in px. */
const cardOf = (page: Page) => {
	const room = page.locator('[data-room=card]');
	const card = room.getByRole('button', { name: 'Turn the card over' });
	const middle = async (): Promise<Spot> => {
		const box = (await card.boundingBox())!;
		return [box.x + box.width / 2, box.y + box.height / 2];
	};
	return {
		room,
		card,
		middle,
		tool: (name: string) => room.getByRole('button', { name, exact: true }),
		lines: (face: 0 | 1) => room.locator('[data-sheet]').nth(face).locator('path'),
		/** Goes through some places with the button pressed, and says where that was in the window. */
		async drag(...way: Spot[]) {
			const [x, y] = await middle();
			const places = way.map(([right, down]): Spot => [x + right, y + down]);
			await page.mouse.move(...places[0]!);
			await page.mouse.down();
			for (const place of places.slice(1)) await page.mouse.move(...place, { steps: 6 });
			await page.mouse.up();
			return places;
		},
		/** How much of the card is inside its room, by area and before its tilt. */
		inside: () =>
			card.evaluate((el) => {
				const holder = el.parentElement!;
				const wall = holder.offsetParent!;
				const [x = 0, y = 0] = holder.style.translate.split(' ').map(parseFloat);
				const part = (at: number, side: number, all: number) =>
					(Math.min(at + side, all) - Math.max(at, 0)) / side;
				return (
					part(holder.offsetLeft + x, holder.offsetWidth, wall.clientWidth) *
					part(holder.offsetTop + y, holder.offsetHeight, wall.clientHeight)
				);
			})
	};
};

test('the card stays where it is left, and only a click turns it over', async ({ page }) => {
	await openCard(page);
	const { card, drag, middle, inside } = cardOf(page);
	const [x, y] = await middle();
	await drag([10, 10], [-30, 60]);
	await expect.poll(async () => (await middle())[0]).toBeCloseTo(x - 40, 0);
	expect((await middle())[1]).toBeCloseTo(y + 50, 0);
	await expect(card).toHaveAttribute('aria-pressed', 'false');

	await card.click();
	await expect(card).toHaveAttribute('aria-pressed', 'true');
	await card.press('Enter');
	await expect(card).toHaveAttribute('aria-pressed', 'false');

	// It may leave through any edge, but never whole, and a narrower room does not lose it.
	await drag([0, 0], [900, 0]);
	expect(await inside()).toBeCloseTo(0.25, 1);
	const { width, height } = page.viewportSize()!;
	await page.setViewportSize({ width: width - 60, height });
	await expect.poll(inside).toBeGreaterThan(0.24);
});

test('a finger scrolls the page over the card, and picks it up when it waits', async ({
	page,
	hasTouch,
	browserName
}) => {
	test.skip(!hasTouch || browserName !== 'chromium', 'Only Chrome lets a test move a real finger');
	await openCard(page);
	const { card, tool, lines, middle, room } = cardOf(page);
	const finger = await page.context().newCDPSession(page);
	const touch = (type: string, points: object[]) =>
		finger.send('Input.dispatchTouchEvent', { type, touchPoints: points } as never);
	/** `wait` before it moves, and `slow` once it has moved a little. */
	const swipe = async (wait: number, slow = 0) => {
		const [x, y] = await middle();
		await touch('touchStart', [{ x, y }]);
		await page.waitForTimeout(wait);
		await touch('touchMove', [{ x, y: y - 9 }]);
		await page.waitForTimeout(slow);
		for (let i = 2; i <= 10; i++) {
			await touch('touchMove', [{ x, y: y - i * 9 }]);
			await page.waitForTimeout(16);
		}
		await touch('touchEnd', []);
		await arrive(page);
	};
	const where = async () => {
		const top = (await middle())[1] - (await room.boundingBox())!.y;
		return { top, scroll: await page.evaluate(() => scrollY) };
	};

	const first = await where();
	await swipe(320);
	const held = await where();
	expect(held.top).toBeLessThan(first.top - 30);
	expect(Math.abs(held.scroll - first.scroll)).toBeLessThan(3);

	// Also when it starts slowly: the finger has not waited, it was already on its way.
	await swipe(0, 260);
	const swiped = await where();
	expect(swiped.scroll).toBeGreaterThan(held.scroll + 20);
	expect(Math.abs(swiped.top - held.top)).toBeLessThan(1);

	// With the pencil the finger draws at once, and neither the page nor the card moves.
	await tool('Draw').tap();
	const before = await where();
	await swipe(0);
	await expect(lines(0)).toHaveCount(1);
	expect(await where()).toEqual(before);
	await expect(card).toHaveAttribute('aria-pressed', 'false');
});

test('the pencil writes under its tip, on both faces and wherever the card is', async ({
	page
}) => {
	await openCard(page);
	const { card, drag, tool, lines } = cardOf(page);
	/** A straight line has its middle where the one of its trip was, and is as long. */
	const follows = async (line: Locator, [from, to]: Spot[]) => {
		await expect
			.poll(async () => {
				const box = (await line.boundingBox())!;
				const length = await line.evaluate((el: SVGPathElement) => {
					const unit = el.closest<HTMLElement>('[data-tool]')!.offsetWidth / 100;
					return el.getTotalLength() * unit;
				});
				return Math.max(
					Math.abs(box.x + box.width / 2 - (from![0] + to![0]) / 2),
					Math.abs(box.y + box.height / 2 - (from![1] + to![1]) / 2),
					Math.abs(length - Math.hypot(to![0] - from![0], to![1] - from![1]))
				);
			})
			.toBeLessThan(2);
	};

	await tool('Draw').click();
	await follows(lines(0).first(), await drag([-50, 20], [40, -25]));
	await expect(card).toHaveAttribute('aria-pressed', 'false');

	// With the pencil in the hand, a click turns the card all the same.
	await card.click();
	await expect(card).toHaveAttribute('aria-pressed', 'true');
	await expect(lines(1)).toHaveCount(0);
	await page.waitForTimeout(1800);
	await tool('Coral').click();
	await follows(lines(1).first(), await drag([-45, -20], [50, 25]));
	await expect(lines(0)).toHaveCount(1);
	const inks = await Promise.all(
		[lines(0), lines(1)].map((line) => line.evaluate((el) => getComputedStyle(el).stroke))
	);
	expect(inks).toEqual(['rgb(27, 22, 38)', 'rgb(255, 92, 57)']);

	// Without it, the same gesture moves the card, and the drawing goes with it.
	await tool('Draw').click();
	await drag([0, 0], [20, 50]);
	await expect(lines(1)).toHaveCount(1);
	await tool('Draw').click();
	await follows(lines(1).last(), await drag([-40, 0], [40, 10]));
});

test('a line that starts with the card in the air waits for it to land', async ({ page }) => {
	await openCard(page);
	const { card, tool, lines, middle } = cardOf(page);
	await tool('Draw').click();
	await card.click();
	const [x, y] = await middle();
	await page.mouse.move(x - 40, y);
	await page.mouse.down();
	// It goes on until the card lands: with few frames per second, that takes longer.
	let i = 0;
	await expect
		.poll(
			async () => {
				i++;
				await page.mouse.move(x + 40 * Math.sin(i / 5), y + (i % 8));
				return lines(1).count();
			},
			{ intervals: [25], timeout: 15_000 }
		)
		.toBe(1);
	await page.mouse.up();
	await expect(lines(1)).toHaveCount(1);
	await expect(lines(0)).toHaveCount(0);
	await expect(card).toHaveAttribute('aria-pressed', 'true');
});

test('the eraser takes away the lines it meets, and no other', async ({ page }) => {
	await openCard(page);
	const { card, drag, tool, lines } = cardOf(page);
	await tool('Draw').click();
	await drag([-50, -25], [-50, 25]);
	await drag([0, -25], [0, 25]);
	await drag([50, -25], [50, 25]);
	await expect(lines(0)).toHaveCount(3);
	await tool('Eraser').click();
	await drag([-70, 0], [20, 0]);
	await expect(lines(0)).toHaveCount(1);
	await expect(card).toHaveAttribute('aria-pressed', 'false');
	await tool('Draw').click();
	await expect(tool('Eraser')).toHaveCount(0);
	await expect(lines(0)).toHaveCount(1);
});

test('only its title opens LinkedIn, and every tool is at hand', async ({ page }) => {
	test.slow(); // The whole building changes size five times.
	await openCard(page);
	const { room, card, tool } = cardOf(page);
	await tool('Draw').click();
	const { width: full, height } = page.viewportSize()!;
	for (const width of [full, 320, 780, 1000, 1024]) {
		await page.setViewportSize({ width, height });
		await room.scrollIntoViewIfNeeded();
		await expect
			.poll(() => room.evaluate((el) => el.getAnimations({ subtree: true }).length))
			.toBe(0);
		const wall = (await room.boundingBox())!;
		const boxes = await Promise.all(
			(await room.getByRole('group').getByRole('button').all()).map((key) => key.boundingBox())
		);
		expect(boxes).toHaveLength(5);
		const under = (await card.boundingBox())!;
		for (const [i, box] of boxes.entries()) {
			expect(Math.min(box!.width, box!.height)).toBeGreaterThanOrEqual(44);
			expect(box!.x).toBeGreaterThan(wall.x);
			expect(box!.y).toBeGreaterThan(wall.y);
			expect(box!.x + box!.width).toBeLessThan(wall.x + wall.width);
			expect(box!.y + box!.height).toBeLessThan(wall.y + wall.height);
			// On a phone they go up one side; where they go in rows, the card has to be over them.
			if (width >= 780) expect(box!.y).toBeGreaterThan(under.y + under.height - 1);
			for (const other of boxes.slice(i + 1)) {
				const apart =
					Math.abs(box!.x - other!.x) >= box!.width || Math.abs(box!.y - other!.y) >= box!.height;
				expect(apart).toBe(true);
			}
		}
		const opens = await room.evaluate((el) => {
			const { left, top, width, height } = el.getBoundingClientRect();
			const link = (x: number, y: number) =>
				document.elementFromPoint(left + width * x, top + height * y)?.closest('a');
			const title = el.querySelector('a')!.getBoundingClientRect();
			return {
				wall: [link(0.02, 0.5), link(0.5, 0.02), link(0.97, 0.03)].filter(Boolean).length,
				title: !!document
					.elementFromPoint(title.left + 20, title.top + title.height / 2)
					?.closest('a')
			};
		});
		expect(opens).toEqual({ wall: 0, title: true });
	}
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
	// Nobody hears the button until its scene downloads, which may come after a quiet network.
	await expect(async () => {
		await room.getByRole('button', { name: 'Pour more tea' }).press('Enter');
		await expect(words.first()).toBeHidden({ timeout: 500 });
	}).toPass();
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
