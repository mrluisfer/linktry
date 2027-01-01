import { expect, test, type Locator } from '@playwright/test';
import { SESSION } from '../../src/rooms/studio/session.ts';
import { arrive, hasSound, open } from './open';

test('the cat answers to touch and keyboard', async ({ page }) => {
	await open(page, '/#f4');
	const cat = page.getByRole('button', { name: 'Pet the cat' });
	const meow = page.getByText('ニャー');
	await cat.click();
	await expect(meow).toBeVisible();
	await expect(meow).toBeHidden();
	await cat.press('Enter');
	await expect(meow).toBeVisible();
});

test('the cat loses his patience little by little, says so out loud, and forgives', async ({
	page
}) => {
	// Without sound he loses his patience all the same, in silence.
	const sound = await hasSound(page);
	// Every cry wakes the sound card up first.
	await page.addInitScript(() => {
		const count = { cries: 0 };
		Object.assign(window, { count });
		if (!('AudioContext' in window)) return;
		const { resume } = AudioContext.prototype;
		AudioContext.prototype.resume = function () {
			count.cries += 1;
			return resume.call(this);
		};
	});
	await open(page, '/#f4');
	const cat = page.getByRole('button', { name: 'Pet the cat' });
	const cries = () =>
		page.evaluate(() => (window as unknown as { count: { cries: number } }).count.cries);
	const room = page.locator('[data-room=desk]');
	const expected = [
		['asleep', 0, 'ニャー'],
		['asleep', 0, 'ニャー'],
		['peek', 1, 'You again?'],
		['peek', 2, 'You again?'],
		['glare', 3, 'I was napping!'],
		['glare', 4, 'I was napping!'],
		['hiss', 5, 'Back off!']
	] as const;
	for (const [mood, heard, says] of expected) {
		await cat.press('Enter');
		await expect(cat).toHaveAttribute('data-mood', mood);
		await expect(room.getByRole('status')).toContainText(says);
		expect(await cries()).toBe(sound ? heard : 0);
	}

	// What he says stays inside the room and out of his face.
	await expect(async () => {
		const [bubble, face, walls] = await Promise.all(
			[room.getByRole('status'), cat.locator('[data-head]'), room].map(
				async (part) => (await part.boundingBox())!
			)
		);
		expect(bubble!.x + bubble!.width).toBeLessThanOrEqual(walls!.x + walls!.width);
		expect(bubble!.y).toBeGreaterThanOrEqual(walls!.y);
		expect(bubble!.x).toBeGreaterThan(face!.x + face!.width * 0.75);
	}).toPass({ timeout: 900 });

	await expect(cat).toHaveAttribute('data-mood', 'yawn', { timeout: 6000 });
	await expect(cat).toHaveAttribute('data-mood', 'asleep');
	expect(await cries()).toBe(sound ? 5 : 0);
});

test('the tail of the cat bends, and nothing cuts it', async ({ page }) => {
	await open(page, '/#f4');
	await arrive(page);
	const cat = page.getByRole('button', { name: 'Pet the cat' });
	const seen = await cat.evaluate(async (el) => {
		const bones = [...el.querySelectorAll('[data-bone]')];
		const room = el.closest('[data-room]')!;
		const poses = new Set<string>();
		let inside = true;
		// A slow computer draws less often, so it gets longer to show as many.
		for (let i = 0; i < 40 || (poses.size <= 20 && i < 300); i++) {
			await new Promise((next) => setTimeout(next, 40));
			const tip = bones.at(-1)!.getBoundingClientRect();
			const walls = room.getBoundingClientRect();
			inside &&= tip.left > walls.left && tip.top > walls.top;
			poses.add(bones.map((bone) => bone.getAttribute('transform')).join());
		}
		return {
			poses: poses.size,
			inside,
			clips: getComputedStyle(el.querySelector('svg')!).overflow
		};
	});
	expect(seen.poses).toBeGreaterThan(20);
	expect(seen.inside).toBe(true);
	expect(seen.clips).toBe('visible');
});

test('the terminal types on its own and rests with the pause', async ({ page }) => {
	await open(page, '/#f4');
	const terminal = page.locator('[data-terminal]');
	const before = await terminal.textContent();
	await expect(terminal).not.toHaveText(before!);
	await page.getByRole('button', { name: 'Pause motion' }).click();
	const paused = await terminal.textContent();
	await page.waitForTimeout(600);
	expect(await terminal.textContent()).toBe(paused);
});

/** Where each part of the room of the terminal is, measured from its walls. */
const layout = (room: Locator) =>
	room.evaluate((el) => {
		const walls = el.getBoundingClientRect();
		const place = (part: string) => {
			const box = el.querySelector(`[data-${part}]`)!.getBoundingClientRect();
			return {
				left: box.left - walls.left,
				right: walls.right - box.right,
				top: box.top - walls.top,
				bottom: box.bottom - walls.top
			};
		};
		return {
			window: place('window'),
			terminal: place('terminal'),
			strip: place('strip'),
			paw: place('paw'),
			head: place('head')
		};
	});

test('the terminal is kept in a folder, and the cat sleeps on its edge', async ({ page }) => {
	await open(page, '/#f4');
	const { window, terminal, strip, paw, head } = await layout(page.locator('[data-room=desk]'));
	for (const side of [window.left, window.right, window.top]) expect(side).toBeCloseTo(8, 0);
	// The window goes in behind the front, and what it writes stays out.
	expect(window.bottom).toBeGreaterThan(strip.top + 20);
	expect(terminal.bottom).toBeLessThanOrEqual(strip.top + 0.5);
	expect([strip.left, strip.right]).toEqual([0, 0]);
	// He lies on the edge, and only the paw goes over it.
	expect(head.bottom).toBeLessThan(strip.top);
	expect(head.bottom).toBeGreaterThan(strip.top - 20);
	expect(paw.top).toBeLessThan(strip.top);
	expect(paw.bottom).toBeGreaterThan(strip.top + 8);
});

test('the paw of the cat does not touch the title', async ({ page }) => {
	await open(page, '/#f4');
	const room = page.locator('[data-room=desk]');
	const paw = (await room.locator('[data-paw]').boundingBox())!;
	const title = await room.getByRole('heading').evaluate((el) => {
		const text = document.createRange();
		text.selectNode(el.lastChild!);
		const { top, right } = text.getBoundingClientRect();
		return { top, right };
	});
	expect(paw.y + paw.height <= title.top || paw.x >= title.right).toBe(true);
});

test('nothing that the terminal writes runs behind the cat', async ({ page }) => {
	await open(page, '/#f4');
	await page.getByRole('button', { name: 'Pause motion' }).click();
	const lines = SESSION.flat().flatMap(({ type, says = '' }) => [`~ ❯ ${type}`, `xx${says}`]);
	const meets = await page.locator('[data-room=desk]').evaluate((room, lines) => {
		const terminal = room.querySelector('[data-terminal]')!;
		const row = document.createElement('span');
		terminal.append(row);
		const ends = lines.map((line) => {
			row.textContent = line;
			return row.getBoundingClientRect().right;
		});
		row.remove();
		const cat = ['bone', 'head'].map((part) =>
			[...room.querySelectorAll(`[data-${part}] path`)].map((path) => path.getBoundingClientRect())
		);
		const left = Math.min(...cat.flat().map((box) => box.left));
		const top = Math.min(...cat.flat().map((box) => box.top));
		return Math.max(...ends) > left && terminal.getBoundingClientRect().bottom > top;
	}, lines);
	expect(meets).toBe(false);
});

const WINDOWS =
	'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/149.0 Safari/537.36';
const MAC =
	'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/26.0 Safari/605.1.15';

/** The buttons of the window from left to right, and how far they are from each end of the bar. */
const buttons = (bar: Locator) =>
	bar.evaluate((el) => {
		const ends = el.getBoundingClientRect();
		const all = [...el.querySelectorAll<HTMLElement>('[data-window-button]')]
			.map((button) => ({ name: button.dataset.windowButton, box: button.getBoundingClientRect() }))
			.sort((a, b) => a.box.left - b.box.left);
		return {
			order: all.map(({ name }) => name),
			left: all[0]!.box.left - ends.left,
			right: ends.right - all.at(-1)!.box.right
		};
	});
const canHover = (bar: Locator) => bar.evaluate(() => matchMedia('(hover: hover)').matches);

test.describe('on Windows', () => {
	test.use({ userAgent: WINDOWS });

	test('the window has the buttons of Windows, and each one lights up alone', async ({ page }) => {
		await open(page, '/#f4');
		await arrive(page);
		const bar = page.locator('[data-room=desk] [data-system]');
		await expect(bar).toHaveAttribute('data-system', 'windows');
		const { order, right } = await buttons(bar);
		expect(order).toEqual(['minimize', 'maximize', 'close']);
		expect(right).toBeCloseTo(0, 0);

		if (!(await canHover(bar))) return;
		const colors = () =>
			bar
				.locator('[data-window-button]')
				.evaluateAll((all) => all.map((el) => getComputedStyle(el).backgroundColor));
		const rest = await colors();
		await bar.locator('[data-window-button=close]').hover();
		await expect.poll(colors).toEqual([rest[0], rest[1], 'rgb(196, 43, 28)']);
		await bar.locator('[data-window-button=minimize]').hover();
		await expect.poll(async () => (await colors())[0]).not.toBe(rest[0]);
		expect((await colors()).slice(1)).toEqual(rest.slice(1));
	});
});

test.describe('on a Mac', () => {
	test.use({ userAgent: MAC });

	test('the window has the buttons of a Mac, and the three show what they do', async ({ page }) => {
		await open(page, '/#f4');
		await arrive(page);
		const bar = page.locator('[data-room=desk] [data-system]');
		await expect(bar).toHaveAttribute('data-system', 'mac');
		const { order, left } = await buttons(bar);
		expect(order).toEqual(['close', 'minimize', 'maximize']);
		expect(left).toBeLessThan(20);

		if (!(await canHover(bar))) return;
		const symbols = () =>
			bar
				.locator('[data-window-button] svg')
				.evaluateAll((all) => all.map((el) => getComputedStyle(el).opacity));
		expect(await symbols()).toEqual(['0', '0', '0']);
		await bar.locator('[data-window-button=minimize]').hover();
		await expect.poll(symbols).toEqual(['1', '1', '1']);
	});
});

test('one window per day, described in words', async ({ page }) => {
	await open(page, '/#f4');
	const tower = page.locator('[data-room=github]');
	await expect(tower.locator('[data-level]')).toHaveCount(135);
	await expect(tower).toContainText(/\d+ neighbors follow along/);
});

test('the chain opens the blinds, and they close on their own', async ({ page }) => {
	// Ten seconds of it are the blinds waiting to close.
	test.setTimeout(40_000);
	await open(page, '/#f4');
	const room = page.locator('[data-room=portfolio]');
	const covered = () =>
		room.evaluate((el) => {
			const slats = [...el.querySelectorAll('[data-slat]')].map((slat) =>
				slat.getBoundingClientRect()
			);
			return (Math.max(...slats.map(({ bottom }) => bottom)) - slats[0]!.top) / el.clientHeight;
		});
	const size = await room.boundingBox();
	expect(await covered()).toBeGreaterThan(0.85);

	await room.getByRole('button', { name: 'Open the blinds' }).click();
	const since = Date.now();
	await expect.poll(covered).toBeLessThan(0.2);
	// Nothing hangs in front of the view: the rail ends up inside the frame.
	const left = async () => {
		const rail = (await room.locator('[data-rail]').boundingBox())!;
		return rail.y + rail.height - size!.y;
	};
	await expect.poll(left).toBeLessThanOrEqual(9);
	expect((await room.boundingBox())!.height).toBe(size!.height);
	await expect(room.getByRole('link', { name: /Portfolio/ })).toBeVisible();

	await expect.poll(covered, { timeout: 14_000 }).toBeGreaterThan(0.85);
	expect(Date.now() - since).toBeGreaterThan(9500);

	await room.getByRole('button', { name: 'Open the blinds' }).press('Enter');
	await expect.poll(covered).toBeLessThan(0.2);
	await room.getByRole('button', { name: 'Close the blinds' }).press('Enter');
	await expect.poll(covered).toBeGreaterThan(0.85);
});

test('held, the chain stretches to the hand, and letting go moves the blinds', async ({ page }) => {
	await open(page, '/#f4');
	await arrive(page);
	const room = page.locator('[data-room=portfolio]');
	// On a phone it is further down, and the mouse only reaches what shows.
	await room.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
	await arrive(page);
	const walls = (await room.boundingBox())!;
	const drop = async () => {
		const box = (await room.locator('[data-drop]').boundingBox())!;
		return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
	};
	const away = async (x: number, y: number) => {
		const at = await drop();
		return Math.hypot(at.x - x, at.y - y);
	};
	// It comes out of the ceiling, not out of the air.
	expect((await room.locator('[data-chain]').boundingBox())!.y).toBeLessThan(walls.y);

	const rest = await drop();
	const hand = [walls.x + walls.width * 0.4, walls.y + walls.height * 0.7] as const;
	await page.mouse.move(rest.x, rest.y);
	await page.mouse.down();
	await page.mouse.move(...hand, { steps: 8 });
	await expect.poll(() => away(...hand)).toBeLessThan(3);
	await page.mouse.up();
	await expect(room.getByRole('button', { name: 'Close the blinds' })).toBeVisible();
	await expect.poll(() => away(rest.x, rest.y)).toBeLessThan(12);

	// From anywhere in the room, even over its link, which stays closed.
	await page.mouse.move(walls.x + 60, walls.y + 90);
	await page.mouse.down();
	await page.mouse.move(...hand, { steps: 8 });
	await expect.poll(() => away(...hand)).toBeLessThan(3);
	await page.mouse.up();
	await expect(room.getByRole('button', { name: 'Open the blinds' })).toBeVisible();
	expect(page.context().pages()).toHaveLength(1);
});

/** How long each bar looks, whole until its scene cuts it, and how far it is from lying down, in degrees. */
const readBars = (room: Locator) =>
	room.locator('[data-bar]').evaluateAll((all) =>
		all.map((bar) => {
			const { clipPath, transform } = getComputedStyle(bar);
			const [, side = 0] = clipPath.match(/[\d.]+px/g)?.map(parseFloat) ?? [];
			const { a, b } = new DOMMatrix(transform);
			return {
				length: Math.round((bar as HTMLElement).offsetWidth - 2 * side),
				turn: Math.round(Math.abs(Math.atan2(b, a) * 57.3)),
				color: Number(getComputedStyle(bar.firstElementChild!).opacity)
			};
		})
	);

test('the bars sort themselves, and only take color as code', async ({ page }) => {
	test.setTimeout(45_000);
	await open(page, '/#f4');
	const room = page.locator('[data-room=leetcode]');
	await room.scrollIntoViewIfNeeded();
	const size = await room.evaluate((el) => [el.clientWidth, el.clientHeight]);

	await expect
		.poll(
			async () => {
				const bars = await readBars(room);
				return bars.every(
					({ length, turn, color }, i) =>
						turn === 90 && color === 0 && (i === 0 || length > bars[i - 1]!.length)
				);
			},
			{ intervals: [80], timeout: 15_000 }
		)
		.toBe(true);
	await expect
		.poll(
			async () => (await readBars(room)).every(({ turn, color }) => turn === 0 && color === 1),
			{
				intervals: [100],
				timeout: 10_000
			}
		)
		.toBe(true);
	expect(await room.evaluate((el) => [el.clientWidth, el.clientHeight])).toEqual(size);
	await expect
		.poll(
			async () => (await readBars(room)).every(({ turn, color }) => turn === 90 && color === 0),
			{
				intervals: [100],
				timeout: 10_000
			}
		)
		.toBe(true);
});

test('what the terminal ran goes up, without growing', async ({ page }) => {
	test.setTimeout(60_000);
	await open(page, '/#f4');
	const terminal = page.locator('[data-terminal]');
	const look = () =>
		terminal.evaluate((el) => ({
			lines: [...el.querySelectorAll('[data-log] > div')].map((line) => line.textContent),
			fits: el.scrollHeight <= el.clientHeight,
			height: el.clientHeight
		}));
	const first = await look();
	const seen = new Set(first.lines);
	await expect
		.poll(
			async () => {
				const now = await look();
				expect(now.fits).toBe(true);
				expect(now.height).toBe(first.height);
				now.lines.forEach((line) => seen.add(line));
				// It keeps the last ones on screen and lets the oldest go.
				return seen.size >= 8 && now.lines.length > 2 && !now.lines.includes(first.lines[0]!);
			},
			{ intervals: [250], timeout: 45_000 }
		)
		.toBe(true);
});

test('the Figma selection resizes on its own', async ({ page }) => {
	await open(page, '/#f4');
	const cursor = page.locator('[data-room=figma]').getByText('Luis');
	await cursor.scrollIntoViewIfNeeded();
	const place = () =>
		cursor.evaluate((el) => {
			const room = el.closest('[data-room]')!.getBoundingClientRect();
			return Math.round(el.getBoundingClientRect().left - room.left);
		});
	const seen: number[] = [];
	const travel = async () => {
		seen.push(await place());
		return Math.max(...seen) - Math.min(...seen);
	};
	await expect.poll(travel, { timeout: 9000, intervals: [200] }).toBeGreaterThan(20);
});

for (const [theme, lamp] of [
	['light', 'rgb(33, 110, 57)'],
	['dark', 'rgb(255, 224, 138)']
] as const) {
	test(`the windows next door follow the ${theme} theme`, async ({ page }) => {
		await page.addInitScript((theme) => localStorage.setItem('linktry-theme', theme), theme);
		await open(page, '/#f4');
		const color = await page.locator('[data-room=github]').evaluate((room) => {
			const lit = room.querySelector<HTMLElement>('[data-level]')!;
			lit.dataset.level = '4';
			return getComputedStyle(lit).backgroundColor;
		});
		expect(color).toBe(lamp);
	});
}
