import { expect, test, type Locator } from '@playwright/test';
import { site } from '../../content/site';
import { arrive, open } from './open';

test('photos move with the button and let the page scroll', async ({ page }) => {
	await open(page, '/#b1');
	const top = page.locator('[data-room=photos] [data-top=true]');
	const next = page.getByRole('button', { name: 'Next photo' });
	const seen = [];
	for (let i = 0; i < site.photos.length; i++) {
		const alt = (await top.locator('img').getAttribute('alt'))!;
		seen.push(alt);
		await next.click();
		await expect(top.locator('img')).not.toHaveAttribute('alt', alt);
	}
	expect(seen).toEqual(site.photos.map((photo) => photo.alt));
	await expect(top.locator('img')).toHaveAttribute('alt', site.photos[0]!.alt);
	expect(await top.evaluate((el) => getComputedStyle(el).touchAction)).toBe('pan-y');
});

/** How much of a photo is inside its room, by area and before its tilt. */
const inside = (photo: Locator) =>
	photo.evaluate((el) => {
		const [a, b] = [el, el.closest('[data-room]')!].map((x) => x.getBoundingClientRect());
		const across = Math.min(a!.right, b!.right) - Math.max(a!.left, b!.left);
		const down = Math.min(a!.bottom, b!.bottom) - Math.max(a!.top, b!.top);
		return (across * down) / (a!.width * a!.height);
	});

/** Where a photo is on its wall. */
const spot = (photo: Locator) => photo.evaluate((el: HTMLElement) => el.style.transform);

test('the photos make a collage: each one stays where it is left, a quarter of it always inside', async ({
	page
}) => {
	await open(page, '/#b1');
	const room = page.locator('[data-room=photos]');
	// In the middle, so there is window to drag to on every side.
	await room.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
	await arrive(page);
	const top = room.locator('[data-top=true]');
	const photo = (i: number) =>
		room.locator('[data-photo]', { has: page.getByAltText(site.photos[i]!.alt) });
	const { width, height } = page.viewportSize()!;
	/**
	 * Takes a photo by the side it comes from, and stops at the edge of the window: further out,
	 * the Firefox of Playwright does not say where the mouse is, nor that it let go.
	 */
	const drag = async (what: Locator, x: number, y: number) => {
		const box = (await what.boundingBox())!;
		const from = {
			x: box.x + box.width * (0.5 - Math.sign(x) * 0.35),
			y: box.y + box.height * (0.5 - Math.sign(y) * 0.35)
		};
		const to = {
			x: Math.min(width - 1, Math.max(1, from.x + x)),
			y: Math.min(height - 1, Math.max(1, from.y + y))
		};
		await page.mouse.move(from.x, from.y);
		await page.mouse.down();
		await page.mouse.move(to.x, to.y, { steps: 8 });
		await page.mouse.up();
	};
	for (const { title } of site.photos) await expect(room.getByText(title)).toBeAttached();

	// The gestures download when their room is near.
	const before = (await photo(0).boundingBox())!;
	await expect(async () => {
		await drag(photo(0), -40, 30);
		expect((await photo(0).boundingBox())!.x).toBeLessThan(before.x - 20);
	}).toPass();
	await expect(top.locator('img')).toHaveAttribute('alt', site.photos[0]!.alt);

	// It arrives with the next frame, and Safari may take its time to draw it.
	await drag(photo(0), 900, 0);
	await expect.poll(() => inside(photo(0))).toBeCloseTo(0.25, 2);
	const left = await spot(photo(0));

	// The one below comes up when it is taken, and the first one does not move.
	await drag(photo(1), -900, 900);
	await expect(top.locator('img')).toHaveAttribute('alt', site.photos[1]!.alt);
	await expect.poll(() => inside(photo(1))).toBeCloseTo(0.25, 2);
	await room.getByRole('button', { name: 'Next photo' }).click();
	expect(await spot(photo(0))).toEqual(left);
	await expect(room.getByRole('link')).toBeInViewport();
});

test('a finger scrolls the page over the photos, and picks one up when it waits', async ({
	page,
	hasTouch,
	browserName
}) => {
	test.skip(!hasTouch || browserName !== 'chromium', 'Only Chrome lets a test move a real finger');
	await open(page, '/#b1');
	await arrive(page);
	const top = page.locator('[data-room=photos] [data-top=true]');
	const finger = await page.context().newCDPSession(page);
	const touch = (type: string, points: object[]) =>
		finger.send('Input.dispatchTouchEvent', { type, touchPoints: points } as never);
	const swipe = async (wait: number) => {
		const box = (await top.boundingBox())!;
		const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
		await touch('touchStart', [{ x, y }]);
		await page.waitForTimeout(wait);
		for (let i = 1; i <= 10; i++) {
			await touch('touchMove', [{ x, y: y - i * 9 }]);
			await page.waitForTimeout(16);
		}
		await touch('touchEnd', []);
		await arrive(page);
	};
	const where = () =>
		top.evaluate((el) => ({
			scroll: scrollY,
			top: el.getBoundingClientRect().top - el.closest('[data-room]')!.getBoundingClientRect().top
		}));

	const first = await where();
	await expect(async () => {
		await swipe(320);
		expect((await where()).top).toBeLessThan(first.top - 50);
	}).toPass();
	const held = await where();
	expect(Math.abs(held.scroll - first.scroll)).toBeLessThan(3);

	await swipe(0);
	const swiped = await where();
	expect(swiped.scroll).toBeGreaterThan(held.scroll + 40);
	expect(Math.abs(swiped.top - held.top)).toBeLessThan(1);
});

test('the stage announces the playlist', async ({ page }) => {
	await open(page, '/#b1');
	const stage = page.locator('[data-room=stage]');
	await expect(stage.getByRole('heading')).toHaveText('Tonight: 1,580 songs');
	await expect(stage.locator('[lang=es]')).toHaveText(site.music.line);
	await expect(stage.getByRole('link', { name: 'Listen on Spotify' })).toHaveAttribute(
		'href',
		site.music.url
	);
});

test('the next record plays a song of the playlist, and says which', async ({ page }) => {
	await open(page, '/#b1');
	const stage = page.locator('[data-room=stage]');
	const next = stage.getByRole('button', { name: 'Next record' });
	const label = () =>
		stage
			.locator('[data-label]')
			.evaluateAll((all) =>
				all
					.filter((el) => getComputedStyle(el).opacity === '1')
					.map((el) => (el as HTMLElement).dataset.label)
			);
	expect(await label()).toEqual(['playlist']);
	const heard = new Set<string>();
	for (let i = 0; i < 3; i++) {
		const before = await label();
		await next.click();
		await expect.poll(label).not.toEqual(before);
		const said = (await stage.getByRole('status').textContent())!;
		const [, title, artist] = said.match(/^Now playing: (.+), by (.+)$/)!;
		await expect(stage.locator('[data-now]')).toHaveText(`${title} by ${artist}`);
		heard.add(said);
	}
	expect(heard.size).toBe(3);
});

test('the records come out at random: another visit, other songs', async ({ page }) => {
	const listen = async () => {
		await open(page, '/#b1');
		const stage = page.locator('[data-room=stage]');
		const now = stage.locator('[data-now]');
		const heard: string[] = [];
		for (let i = 0; i < 4; i++) {
			const before = (await now.textContent())!;
			await stage.getByRole('button', { name: 'Next record' }).click();
			await expect(now).not.toHaveText(before);
			heard.push((await now.textContent())!);
		}
		// Its cover has arrived, through this site: nobody's browser talks to Spotify.
		const picture = stage.locator('[data-label] img').first();
		await expect
			.poll(() => picture.evaluate((el: HTMLImageElement) => el.naturalWidth))
			.not.toBe(0);
		expect(await picture.evaluate((el: HTMLImageElement) => new URL(el.currentSrc).origin)).toBe(
			new URL(page.url()).origin
		);
		return heard;
	};
	const first = await listen();
	await page.goto('about:blank');
	expect(await listen()).not.toEqual(first);
});

test('a hand stops the record and spins it, and only a touch changes it', async ({ page }) => {
	await open(page, '/#b1');
	await arrive(page);
	const stage = page.locator('[data-room=stage]');
	const deck = stage.locator('[data-deck]');
	const now = stage.locator('[data-now]');
	const rotor = stage.locator('[data-rotor]');
	const angle = () =>
		rotor.evaluate((el) => {
			const { a, b } = new DOMMatrix(getComputedStyle(el).transform);
			return (Math.atan2(b, a) * 180) / Math.PI;
		});
	const still = await angle();
	await expect.poll(angle).not.toBe(still);

	const box = (await deck.boundingBox())!;
	const [x, y, r] = [box.x + box.width / 2, box.y + box.height / 2, box.width * 0.36];
	const hint = await now.textContent();
	await page.mouse.move(x + r, y);
	await page.mouse.down();
	await expect(stage).toHaveAttribute('data-held', '');
	// It stops with the next frame.
	await expect.poll(() => rotor.evaluate((el) => el.getAnimations()[0]!.pending)).toBe(false);
	const held = await angle();
	await page.waitForTimeout(200);
	expect(await angle()).toBeCloseTo(held, 3);
	for (let i = 1; i <= 9; i++) {
		const turn = (i * 10 * Math.PI) / 180;
		await page.mouse.move(x + r * Math.cos(turn), y + r * Math.sin(turn));
	}
	// Safari tells where the mouse is in whole pixels, so it may be off by half a degree.
	const turned = (((await angle()) - held + 540) % 360) - 180;
	expect(Math.abs(turned - 90)).toBeLessThan(1);
	await page.mouse.up();
	await expect(stage).not.toHaveAttribute('data-held');
	await page.waitForTimeout(600);
	await expect(now).toHaveText(hint!);

	await deck.click({ position: { x: box.width / 2, y: box.height * 0.2 } });
	await expect(now).not.toHaveText(hint!);
});

test('with reduced motion the record rests, and the next one is on at once', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await open(page, '/#b1');
	await arrive(page);
	const stage = page.locator('[data-room=stage]');
	const rotor = stage.locator('[data-rotor]');
	const pose = () => rotor.evaluate((el) => getComputedStyle(el).transform);
	const before = await pose();
	await page.waitForTimeout(400);
	expect(await pose()).toBe(before);
	await stage.getByRole('button', { name: 'Next record' }).click();
	await expect(stage.locator('[data-now]')).toContainText(' by ', { timeout: 300 });
});
