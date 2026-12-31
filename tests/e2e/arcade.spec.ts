import { expect, test, type Page } from '@playwright/test';
import { site } from '../../content/site';
import { GOAL, POST } from '../../src/rooms/arcade/ball-physics';
import { arrive, open } from './open';

test('a tap kicks the ball and the counter goes up', async ({ page }) => {
	test.setTimeout(45_000);
	await open(page, '/#f3');
	const ball = page.getByRole('button', { name: 'Kick the ball' });
	await expect(async () => {
		await ball.dispatchEvent('click');
		await expect(page.getByTestId('goals')).not.toHaveText('0', { timeout: 1500 });
	}).toPass({ timeout: 40_000 });
});

test('a real touch on the ball sends it towards the goal', async ({ page, hasTouch }) => {
	await open(page, '/#f3');
	await arrive(page);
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
	await open(page, '/#f3');
	await arrive(page);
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
	await open(page, '/#f3');
	await arrive(page);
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

/** A stand-in for YouTube that answers as its player does. */
const PLAYER = `<script>
	const say = (event, info) => parent.postMessage(JSON.stringify({ event, info }), '*');
	addEventListener('message', ({ data }) => {
		const { event, func } = JSON.parse(data);
		if (event === 'listening') say('infoDelivery', { playerState: 1, currentTime: 15, duration: 60 });
		if (func === 'pauseVideo') say('onStateChange', 2);
		if (func === 'playVideo') say('onStateChange', 1);
		if (func) document.documentElement.dataset.last = func;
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
