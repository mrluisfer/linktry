import { expect, test, type Page } from '@playwright/test';
import { site } from '../../content/site';
import { GOAL, POST } from '../../src/rooms/arcade/ball-physics';
import { arrive, hasSound, open } from './open';

test('a tap kicks the ball and the counter goes up', async ({ page }) => {
	test.setTimeout(45_000);
	await open(page, '/#f3');
	const ball = page.getByRole('button', { name: 'Kick the ball' });
	await expect(async () => {
		await ball.dispatchEvent('click');
		await expect(page.getByTestId('goals')).not.toHaveText('0', { timeout: 1500 });
	}).toPass({ timeout: 40_000 });
});

/** Opens the arcade and waits for its scene: until it arrives, the ball does not answer to a hand. */
async function kickOff(page: Page) {
	await open(page, '/#f3');
	await arrive(page);
	await expect(page.locator('[data-room=la-reta] [data-ball]')).toHaveAttribute('data-rest', 'new');
}

test('a real touch on the ball sends it towards the goal', async ({ page, hasTouch }) => {
	await kickOff(page);
	const ball = page.getByRole('button', { name: 'Kick the ball' });
	const from = (await ball.boundingBox())!;
	const at = [from.x + 29, from.y + 29] as const;
	if (hasTouch) await page.touchscreen.tap(...at);
	else await page.mouse.click(...at);
	await page.waitForFunction((x) => {
		const ball = document.querySelector('[data-ball]')!;
		return ball.getBoundingClientRect().x - x > 20;
	}, from.x);
});

test('the ball follows the finger and flies when released', async ({ page }) => {
	await kickOff(page);
	const ball = page.getByRole('button', { name: 'Kick the ball' });
	const from = (await ball.boundingBox())!;
	const x = from.x + from.width / 2;
	const y = from.y + from.height / 2;
	await page.mouse.move(x, y);
	await page.mouse.down();
	await page.mouse.move(x + 40, y + 60, { steps: 6 });
	const held = (await ball.boundingBox())!;
	expect(held.x + held.width / 2).toBeCloseTo(x + 40, -1);
	expect(held.y + held.height / 2).toBeCloseTo(y + 60, -1);
	await page.mouse.up();
});

test('the posts are drawn where the ball meets them', async ({ page }) => {
	await open(page, '/#f3');
	const room = page.locator('[data-room=la-reta]');
	const middles = await room.evaluate((el) => {
		const box = el.getBoundingClientRect();
		return [...el.querySelectorAll('[data-post]')].map((post) => {
			const { left, top, width, height } = post.getBoundingClientRect();
			return {
				fromRight: box.right - left - width / 2,
				share: (top + height / 2 - box.top) / box.height,
				radius: width / 2
			};
		});
	});
	expect(middles).toHaveLength(2);
	for (const [i, share] of [GOAL.from, GOAL.to].entries()) {
		expect(middles[i]!.share).toBeCloseTo(share, 2);
		expect(middles[i]!.fromRight).toBeCloseTo(POST.x, 0);
		expect(middles[i]!.radius).toBeCloseTo(POST.radius, 0);
	}
});

test('over the link the ball comes first, and around it the link still works', async ({ page }) => {
	await kickOff(page);
	const room = page.locator('[data-room=la-reta]');
	const ball = page.getByRole('button', { name: 'Kick the ball' });
	const from = (await ball.boundingBox())!;
	const link = (await room.getByRole('link', { name: 'Open La Reta' }).boundingBox())!;
	const edge = { x: link.x + 20, y: link.y + link.height / 2 };
	await page.mouse.move(from.x + 29, from.y + 29);
	await page.mouse.down();
	await page.mouse.move(edge.x, edge.y, { steps: 8 });
	// Held still, the ball stays where the hand leaves it.
	await page.waitForTimeout(150);
	await page.mouse.up();
	const put = (await ball.boundingBox())!;
	const middle = { x: put.x + 29, y: put.y + 29 };
	const under = (x: number, y: number) =>
		page.evaluate(
			([x, y]) => document.elementFromPoint(x!, y!)?.closest('a, button')?.tagName,
			[x, y]
		);
	expect(await under(middle.x, middle.y)).toBe('BUTTON');
	expect(await under(middle.x + 25, middle.y)).toBe('BUTTON');
	expect(await under(middle.x + 34, middle.y)).toBe('A');
	expect(await under(link.x + link.width - 16, middle.y)).toBe('A');

	// A click on the ball kicks it, without opening anything.
	await page.mouse.click(middle.x, middle.y);
	await expect.poll(async () => (await ball.boundingBox())!.x).toBeGreaterThan(put.x + 40);
	expect(page.context().pages()).toHaveLength(1);
});

/** What the pitch says in big letters, if anything. */
const shouted = (page: Page) =>
	page.locator('[data-room=la-reta]').evaluate((room) => {
		const seen = (name: string) => getComputedStyle(room.querySelector(name)!).opacity === '1';
		if (seen('[data-shout]')) return 'goal';
		return seen('[data-result]') ? room.querySelector('[data-result]')!.textContent : '';
	});

test('with reduced motion a shot shows its result without the trip', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await open(page, '/#f3');
	const ball = page.getByRole('button', { name: 'Kick the ball' });
	const goals = page.getByTestId('goals');
	const seen = new Set<string | null>();
	await expect(async () => {
		const before = await goals.textContent();
		await ball.press('Enter');
		const said = await shouted(page);
		const scored = (await goals.textContent()) !== before;
		if (said) expect(said === 'goal').toBe(scored);
		seen.add(said);
		expect([...seen]).toEqual(expect.arrayContaining(['goal', 'Saved!']));
	}).toPass({ timeout: 20_000, intervals: [50] });
});

test('only a goal is shouted, and the ball comes back to play', async ({ page }) => {
	test.setTimeout(60_000);
	await open(page, '/#f3');
	const ball = page.getByRole('button', { name: 'Kick the ball' });
	const home = (await ball.boundingBox())!;
	// Shot after shot until one goes in, watching every frame: neither a save nor a post says a word.
	const heard = await page.locator('[data-room=la-reta]').evaluate(async (room) => {
		const now = () => new Promise<number>(requestAnimationFrame);
		const shouting = () => Number(getComputedStyle(room.querySelector('[data-shout]')!).opacity);
		const result = room.querySelector('[data-result]')!;
		const goals = room.querySelector('[data-testid=goals]')!;
		const before = new Set<string | number>();
		for (let shot = 0; shot < 30 && goals.textContent === '0'; shot++) {
			room.querySelector<HTMLElement>('[data-ball]')!.click();
			for (const start = await now(); (await now()) - start < 1200;) {
				if (goals.textContent !== '0') break;
				before.add(result.textContent).add(shouting());
			}
		}
		let shout = 0;
		for (const start = await now(); (await now()) - start < 1500;)
			shout = Math.max(shout, shouting());
		return { goals: goals.textContent, before: [...before], shout };
	});
	expect(heard).toEqual({ goals: '1', before: ['', 0], shout: 1 });
	await expect.poll(() => shouted(page)).toBe('');
	await expect
		.poll(async () => Math.abs((await ball.boundingBox())!.x - home.x), { timeout: 5000 })
		.toBeLessThan(2);
});

test('a ball that stops by the goal is given back by the keeper, never scored', async ({
	page
}) => {
	// It rolls by frames, so on a slow computer it takes its time to stop.
	test.slow();
	await open(page, '/#f3');
	const room = page.locator('[data-room=la-reta]');
	await room.scrollIntoViewIfNeeded();
	await arrive(page);
	await expect(room.locator('[data-ball]')).toHaveAttribute('data-rest', 'new');
	// A hand with its own clock, so the push is always as weak: along the top, it dies by the goal.
	const seen = await room.evaluate(async (root) => {
		const ball = root.querySelector<HTMLElement>('[data-ball]')!;
		ball.setPointerCapture = () => {};
		let [x, y, time] = [0, 0, 0];
		const hand = (type: string, dx: number, dy: number, ms: number) => {
			[x, y, time] = [x + dx, y + dy, time + ms];
			const event = new PointerEvent(type, { bubbles: true, pointerId: 9, clientX: x, clientY: y });
			Object.defineProperty(event, 'timeStamp', { value: time });
			ball.dispatchEvent(event);
		};
		hand('pointerdown', 0, 0, 0);
		hand('pointermove', root.clientWidth * 0.56 - ball.offsetLeft, 4 - ball.offsetTop, 2000);
		for (let i = 0; i < 12; i++) hand('pointermove', i < 8 ? 0 : 3.2, 0, 1000 / 60);
		hand('pointerup', 0, 0, 1);

		const at = (name: string) =>
			new DOMMatrix(getComputedStyle(root.querySelector(`[data-${name}]`)!).transform).e;
		const seen = { reached: 0, left: 0, end: 0 };
		// He is off his line only for a moment, so every frame counts.
		while (ball.dataset.rest !== '') {
			await new Promise(requestAnimationFrame);
			seen.end = (ball.offsetLeft + at('ball')) / root.clientWidth;
			seen.reached = Math.max(seen.reached, seen.end);
			seen.left = Math.max(seen.left, Math.abs(at('keeper')));
		}
		return seen;
	});
	expect(seen.reached).toBeGreaterThan(0.61);
	expect(seen.left).toBeGreaterThan(12);
	expect(seen.end).toBeLessThan(0.5);
	await expect(room.getByTestId('goals')).toHaveText('0');
});

/** Writes down every recording that starts or stops: how long it is, and whether it goes round. */
async function listen(page: Page) {
	test.skip(!(await hasSound(page)), 'This browser has no sound');
	await page.addInitScript(() => {
		const heard: string[] = [];
		const { start, stop } = AudioBufferSourceNode.prototype;
		const name = ({ loop, buffer }: AudioBufferSourceNode) => {
			if (loop) return 'crowd';
			const { duration } = buffer!;
			return duration < 0.3 ? 'ball' : duration < 2 ? 'siu' : duration < 5 ? 'voice' : 'cheer';
		};
		AudioBufferSourceNode.prototype.start = function (...args) {
			heard.push(name(this));
			return start.apply(this, args);
		};
		AudioBufferSourceNode.prototype.stop = function (...args) {
			heard.push(`${name(this)} leaves`);
			return stop.apply(this, args);
		};
		Object.assign(window, { heard });
	});
	return () => page.evaluate(() => (window as unknown as { heard: string[] }).heard);
}

test('the stadium sounds only when someone plays, and its button silences it for good', async ({
	page
}) => {
	const heard = await listen(page);
	const recordings: string[] = [];
	page.on('request', (request) => {
		if (request.url().endsWith('.aac')) recordings.push(request.url());
	});
	await open(page, '/#f3');
	const room = page.locator('[data-room=la-reta]');
	await room.scrollIntoViewIfNeeded();
	await arrive(page);
	await expect(room.locator('[data-ball]')).toHaveAttribute('data-rest', 'new');
	expect(await heard()).toEqual([]);
	expect(recordings).toEqual([]);

	const shoot = () => room.locator('[data-ball]').evaluate((ball: HTMLElement) => ball.click());
	await shoot();
	expect(await heard()).toContain('ball');
	await expect.poll(heard).toContain('crowd');

	await room.getByRole('button', { name: 'Mute the stadium' }).click();
	expect(await heard()).toContain('crowd leaves');
	const before = (await heard()).length;
	await shoot();
	await page.waitForTimeout(800);
	expect((await heard()).length).toBe(before);

	await page.reload({ waitUntil: 'networkidle' });
	await expect(room.getByRole('button', { name: 'Unmute the stadium' })).toBeVisible();
});

/** What starts to sound, without what goes quiet. */
const started = (heard: string[]) => heard.filter((one) => !one.endsWith('leaves'));

test.describe('nobody hears the stadium without playing', () => {
	/** With the ball ready and the sound of the page written down. */
	async function enter(page: Page) {
		const heard = await listen(page);
		await open(page, '/#f3');
		const ball = page.locator('[data-room=la-reta] [data-ball]');
		await ball.scrollIntoViewIfNeeded();
		await arrive(page);
		await expect(ball).toHaveAttribute('data-rest', 'new');
		return { heard, shoot: () => ball.evaluate((el: HTMLElement) => el.click()) };
	}

	test('a ball that was in the air when they left the tab ends in silence', async ({ page }) => {
		const { heard, shoot } = await enter(page);
		await shoot();
		const before = await page.evaluate(() => {
			const turn = (hidden: boolean) => {
				Object.defineProperty(document, 'hidden', { value: hidden, configurable: true });
				document.dispatchEvent(new Event('visibilitychange'));
			};
			turn(true);
			turn(false);
			return [...(window as unknown as { heard: string[] }).heard];
		});
		await page.waitForTimeout(2500);
		expect(started(await heard())).toEqual(started(before));
		// And it is there again for the next one.
		await shoot();
		expect(started(await heard()).length).toBeGreaterThan(started(before).length);
	});

	test('the crowd leaves when they go to another window', async ({ page }) => {
		const { heard, shoot } = await enter(page);
		await shoot();
		await expect.poll(heard).toContain('crowd');
		await page.evaluate(() => dispatchEvent(new Event('blur')));
		const before = await heard();
		expect(before).toContain('crowd leaves');
		await page.waitForTimeout(2000);
		expect(started(await heard())).toEqual(started(before));
	});

	test('a crowd that takes too long to download does not come later', async ({ page }) => {
		let arrives = () => {};
		const late = new Promise<void>((done) => (arrives = done));
		await page.route('**/*.aac', async (route) => {
			await late;
			await route.continue();
		});
		const { heard, shoot } = await enter(page);
		await shoot();
		await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
		const room = page.locator('[data-room=la-reta]');
		await expect(room).toHaveAttribute('data-away');
		await room.evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
		await expect(room).toHaveAttribute('data-active');
		const loaded = page.waitForResponse(/crowd\.aac/);
		arrives();
		await (await loaded).finished();
		await page.waitForTimeout(800);
		expect(await heard()).not.toContain('crowd');
	});
});

test('the stadium has the same volume as the video, and remembers it', async ({
	page,
	hasTouch
}) => {
	test.skip(hasTouch, 'A phone has buttons of its own for the volume');
	const heard = await listen(page);
	await open(page, '/#f3');
	const room = page.locator('[data-room=la-reta]');
	await room.scrollIntoViewIfNeeded();
	await arrive(page);
	const slider = room.getByRole('slider', { name: 'Volume' });
	await expect(slider).toBeHidden();
	await room.getByRole('button', { name: 'Mute the stadium' }).hover();
	const waits = await room
		.locator('[data-volume]')
		.evaluate((panel) => panel.getAnimations().map(({ effect }) => effect!.getTiming().delay));
	expect(new Set(waits)).toEqual(new Set([1000]));
	await expect(slider).toBeVisible();

	const { width, height } = (await slider.boundingBox())!;
	await slider.click({ position: { x: width / 2, y: height * 0.7 } });
	const level = await slider.inputValue();
	expect(Number(level)).toBeGreaterThan(10);
	expect(Number(level)).toBeLessThan(40);
	// The crowd says how loud it is.
	await expect.poll(heard).toContain('crowd');

	await room.getByRole('button', { name: 'Mute the stadium' }).click();
	await expect(slider).toHaveValue('0');
	await room.getByRole('button', { name: 'Unmute the stadium' }).click();
	await expect(slider).toHaveValue(level);
	await page.reload({ waitUntil: 'networkidle' });
	await room.getByRole('button', { name: 'Mute the stadium' }).hover();
	await expect(slider).toHaveValue(level);
});

test('a goal brings the crowd to its feet, and the first one, the commentator too', async ({
	page
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	const heard = await listen(page);
	await open(page, '/#f3');
	const room = page.locator('[data-room=la-reta]');
	await room.scrollIntoViewIfNeeded();
	const goals = room.getByTestId('goals');
	await expect(room.locator('[data-ball]')).toHaveAttribute('data-rest', 'new');
	// The long recordings only come with the first shot, so the first goals may find them on their way.
	await expect(async () => {
		await room.locator('[data-ball]').evaluate((ball: HTMLElement) => ball.click());
		await page.waitForTimeout(100);
		expect(await heard()).toEqual(expect.arrayContaining(['ball', 'cheer', 'voice']));
	}).toPass({ timeout: 18_000, intervals: [50] });
	expect(Number(await goals.textContent())).toBeGreaterThan(0);
	// Whoever asked for less motion gets the sound of the shots, without a crowd that never ends.
	expect(await heard()).not.toContain('crowd');
});

test('now and then a goal brings a famous shout, and the next ones do not', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	const heard = await listen(page);
	await open(page, '/#f3');
	const ball = page.locator('[data-room=la-reta] [data-ball]');
	await ball.scrollIntoViewIfNeeded();
	await expect(ball).toHaveAttribute('data-rest', 'new');
	/** Shoots until it has heard this many goals, or this many shouts. */
	const play = (sound: string, times: number) =>
		ball.evaluate(
			async (el: HTMLElement, { sound, times }) => {
				const { heard } = window as unknown as { heard: string[] };
				const count = () => heard.filter((one) => one === sound).length;
				const enough = count() + times;
				while (count() < enough) {
					el.click();
					await new Promise((next) => setTimeout(next, 30));
				}
			},
			{ sound, times }
		);
	await play('siu', 1);
	const goals = (await heard()).filter((one) => /cheer|siu|voice/.test(one));
	// It comes with the crowd, and the commentator lets him speak.
	expect(goals.slice(-2)).toEqual(['cheer', 'siu']);
	await play('cheer', 8);
	expect((await heard()).filter((one) => one === 'siu')).toHaveLength(1);
});

test('the Twitch logo drifts in color and only jumps in a corner', async ({ page }) => {
	await open(page, '/#f3');
	await arrive(page);
	const seen = await page.locator('[data-room=twitch] [data-screen]').evaluate((screen) => {
		const logo = screen.querySelector('[data-logo]')!;
		const paint = screen.querySelector('[data-paint]')!;
		const moves = screen.getAnimations({ subtree: true });
		const lap = Number(paint.getAnimations()[0]!.effect!.getTiming().duration);
		const border = parseFloat(getComputedStyle(screen).borderTopWidth);
		const corners: number[] = [];
		const jumps: number[] = [];
		let last = 0;
		for (const move of moves) move.pause();
		// A little more than one lap, a hundredth at a time.
		for (let step = 1; step <= 105; step += 0.25) {
			for (const move of moves) move.currentTime = (lap * step) / 100;
			const [glass, box, strip] = [screen, logo, paint].map((el) => el.getBoundingClientRect());
			const touches = (gap: number) => Math.abs(gap - border) < 1;
			const side = touches(box!.left - glass!.left) || touches(glass!.right - box!.right);
			const end = touches(box!.top - glass!.top) || touches(glass!.bottom - box!.bottom);
			if (side && end) corners.push(step);
			const gone = (box!.top - strip!.top) / (strip!.height - box!.height);
			if (Math.abs(gone - last) > 0.02) jumps.push(step);
			last = gone;
		}
		return { moves: moves.length, corners, jumps };
	});
	expect(seen).toEqual({ moves: 3, corners: [100], jumps: [100] });
});

test('the video loads only on request', async ({ page }) => {
	await page.route(/youtube/, (route) => route.fulfill({ body: '' }));
	await open(page, '/#f3');
	const room = page.locator('[data-room=video]');
	await expect(page.locator('iframe')).toHaveCount(0);
	await expect(room).toContainText(site.video.title);
	await expect(room).toContainText('Joma Tech');
	await room.getByRole('link', { name: /Play/ }).click();
	await expect(page.locator('iframe')).toHaveAttribute(
		'src',
		/youtube-nocookie\.com\/embed\/rR4n-0KYeKQ/
	);
});

test('the play button says what it does, and only the button', async ({ page, isMobile }) => {
	await open(page, '/#f3');
	await arrive(page);
	const room = page.locator('[data-room=video]');
	const play = room.getByRole('link', { name: `Play the video: ${site.video.title}` });
	const tip = room.getByText('Play the video', { exact: true });
	await expect(tip).toBeHidden();
	if (!isMobile) {
		await room.hover({ position: { x: 40, y: 40 } });
		await page.waitForTimeout(300);
		await expect(tip).toBeHidden();
		await play.hover();
		await expect(tip).toBeVisible();
		await room.hover({ position: { x: 40, y: 40 } });
		await expect(tip).toBeHidden();
	}
	await page.keyboard.press('Shift');
	await play.focus();
	await expect(tip).toBeVisible();
});

/** A stand-in for YouTube that answers as its player does. */
const PLAYER = `<script>
	const say = (event, info) => parent.postMessage(JSON.stringify({ event, info }), '*');
	addEventListener('message', ({ data }) => {
		const { event, func, args } = JSON.parse(data);
		if (event === 'listening') say('infoDelivery', { playerState: 1, currentTime: 15, duration: 60 });
		if (func === 'pauseVideo') say('onStateChange', 2);
		if (func === 'playVideo') say('onStateChange', 1);
		if (func === 'setVolume') say('infoDelivery', { volume: args[0] });
		if (func) document.documentElement.dataset.last = [func, ...args].join(' ');
	});
</script>`;

test('the video obeys the buttons beside it', async ({ page }) => {
	await page.route(/youtube/, (route) => route.fulfill({ contentType: 'text/html', body: PLAYER }));
	await open(page, '/#f3');
	const room = page.locator('[data-room=video]');
	const size = await room.boundingBox();
	await room.getByRole('link', { name: /Play/ }).click();
	const last = page.frameLocator('iframe').locator('html');
	await expect(room.locator('[style*="scaleY(0.25)"]')).toBeAttached();

	await room.getByRole('button', { name: 'Pause the video' }).click();
	await expect(last).toHaveAttribute('data-last', 'pauseVideo');
	await room.getByRole('button', { name: 'Resume the video' }).click();
	await expect(last).toHaveAttribute('data-last', 'playVideo');
	await room.getByRole('button', { name: 'Mute the video' }).click();
	await expect(last).toHaveAttribute('data-last', 'mute');
	expect((await room.boundingBox())!.height).toBe(size!.height);

	await room.getByRole('button', { name: 'Close the video' }).press('Enter');
	await expect(page.locator('iframe')).toHaveCount(0);
	await expect(room.getByRole('link', { name: /Play/ })).toBeFocused();
});

test('the volume opens when the mouse stays on its button, and a click still mutes', async ({
	page,
	hasTouch
}) => {
	test.skip(hasTouch, 'A phone has buttons of its own for the volume');
	await page.route(/youtube/, (route) => route.fulfill({ contentType: 'text/html', body: PLAYER }));
	await open(page, '/#f3');
	const room = page.locator('[data-room=video]');
	await room.getByRole('link', { name: /Play/ }).click();
	const last = page.frameLocator('iframe').locator('html');
	const slider = room.getByRole('slider', { name: 'Volume' });
	const panel = room.locator('[data-volume]');
	await expect(room.locator('[style*="scaleY(0.25)"]')).toBeAttached();
	await expect(slider).toBeHidden();

	await room.getByRole('button', { name: 'Mute the video' }).hover();
	const waits = await panel.evaluate((element) =>
		element.getAnimations().map((animation) => animation.effect!.getTiming().delay)
	);
	expect(waits.length).toBeGreaterThan(0);
	expect(new Set(waits)).toEqual(new Set([1000]));
	await expect(slider).toBeVisible();
	const video = (await page.locator('iframe').boundingBox())!;
	expect((await panel.boundingBox())!.x).toBeGreaterThanOrEqual(video.x + video.width - 1);

	await room.getByRole('button', { name: 'Mute the video' }).click();
	await expect(last).toHaveAttribute('data-last', 'mute');
	await expect(slider).toHaveValue('0');
	await room.getByRole('button', { name: 'Unmute the video' }).click();
	await expect(last).toHaveAttribute('data-last', 'unMute');
	await expect(slider).toHaveValue('100');

	const { width, height } = (await slider.boundingBox())!;
	await slider.click({ position: { x: width / 2, y: height * 0.75 } });
	const quarter = Number(await slider.inputValue());
	expect(quarter).toBeGreaterThan(10);
	expect(quarter).toBeLessThan(35);
	await expect(last).toHaveAttribute('data-last', `setVolume ${quarter}`);

	// All the way down is silence, and from there the button brings the sound back.
	await slider.press('Home');
	await expect(last).toHaveAttribute('data-last', 'setVolume 0');
	await room.getByRole('button', { name: 'Unmute the video' }).click();
	await expect(last).toHaveAttribute('data-last', 'setVolume 50');
	await page.mouse.move(2, 2);
	await expect(slider).toBeHidden();
});

test('the keyboard reaches the volume without waiting', async ({ page }) => {
	await page.route(/youtube/, (route) => route.fulfill({ contentType: 'text/html', body: PLAYER }));
	await open(page, '/#f3');
	const room = page.locator('[data-room=video]');
	await room.getByRole('link', { name: /Play/ }).press('Enter');
	const last = page.frameLocator('iframe').locator('html');
	await expect(room.locator('[style*="scaleY(0.25)"]')).toBeAttached();
	await room.getByRole('button', { name: 'Pause the video' }).press('Tab');
	await expect(room.getByRole('button', { name: 'Mute the video' })).toBeFocused();
	await page.keyboard.press('Tab');
	const slider = room.getByRole('slider', { name: 'Volume' });
	await expect(slider).toBeFocused();
	await page.keyboard.press('ArrowDown');
	await expect(last).toHaveAttribute('data-last', 'setVolume 99');
	await page.keyboard.press('ArrowUp');
	await expect(last).toHaveAttribute('data-last', 'setVolume 100');
	await expect(slider).toHaveAttribute('aria-valuetext', '100%');
});

test('when the video ends, its room comes back', async ({ page }) => {
	await page.route(/youtube/, (route) => route.fulfill({ contentType: 'text/html', body: PLAYER }));
	await open(page, '/#f3');
	const room = page.locator('[data-room=video]');
	await room.getByRole('link', { name: /Play/ }).click();
	await expect(room.locator('[style*="scaleY(0.25)"]')).toBeAttached();
	await page
		.frameLocator('iframe')
		.locator('html')
		.evaluate(() => parent.postMessage(JSON.stringify({ event: 'onStateChange', info: 0 }), '*'));
	await expect(page.locator('iframe')).toHaveCount(0);
	await expect(room).toContainText('On repeat');
});

test('without a connection for its scene, a room stays complete', async ({ page }) => {
	const errors: Error[] = [];
	page.on('pageerror', (error) => errors.push(error));
	await page.setViewportSize({ width: 1024, height: 500 });
	await open(page);
	await page.route('**/_next/static/**', (route) => route.abort());
	await page.locator('#f3').scrollIntoViewIfNeeded();
	await arrive(page);
	await expect(page.locator('[data-room=la-reta]').getByRole('link')).toBeVisible();
	expect(errors).toEqual([]);
});

test('with reduced motion the keeper can be beaten with taps alone', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await open(page, '/#f3');
	const ball = page.getByRole('button', { name: 'Kick the ball' });
	await expect(async () => {
		await ball.evaluate((element: HTMLElement) => element.click());
		expect(await shouted(page)).not.toBe('');
	}).toPass();
	const shots = 80;
	await ball.evaluate((element: HTMLElement, times) => {
		for (let i = 0; i < times; i++) element.click();
	}, shots);
	const goals = Number(await page.getByTestId('goals').textContent());
	expect(goals).toBeGreaterThan(0);
	expect(goals).toBeLessThan(shots);
});
