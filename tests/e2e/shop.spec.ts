import { expect, test } from '@playwright/test';
import { site } from '../../content/site';
import { arrive, open } from './open';

test('picking a can shows its project', async ({ page }) => {
	await open(page, '/#f1');
	const shop = page.locator('[data-room=vending]');
	const invite = shop.getByRole('heading', { name: 'Pick a can' });
	await expect(invite).toBeVisible();
	await expect(shop.locator('[aria-pressed=true]')).toHaveCount(0);
	await shop.getByRole('button', { name: 'La Reta' }).click();
	await expect(shop.getByRole('heading', { name: 'La Reta' })).toBeVisible();
	await expect(invite).toBeHidden();
	await shop.getByRole('button', { name: 'Monfly' }).click();
	await expect(shop.getByRole('heading', { name: 'Monfly' })).toBeVisible();
	await shop.getByRole('button', { name: 'La Reta' }).click();
	await expect(shop.getByRole('heading', { name: 'Monfly' })).toBeHidden();
	await expect(shop.getByRole('button', { name: 'La Reta' })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
	await expect(shop.getByRole('link', { name: /Open project/ })).toHaveAttribute(
		'href',
		'https://la-reta-credix.vercel.app/'
	);
	await expect(shop.getByRole('link', { name: /Open repository/ })).toHaveAttribute(
		'href',
		'https://github.com/La-Reta/la-reta'
	);
});

test('the can falls to the tray, also when you change your mind halfway', async ({ page }) => {
	await open(page, '/#f1');
	const shop = page.locator('[data-room=vending]');
	const fallen = shop.locator('[data-tray] [data-can]');
	await expect(async () => {
		await shop.getByRole('button', { name: 'Cusana' }).click();
		await shop.getByRole('button', { name: 'nvim' }).click();
		await expect(fallen).toHaveCount(1, { timeout: 500 });
	}).toPass();
	await expect(fallen).toHaveAttribute('data-can', 'nvim');
	await expect(shop.getByRole('heading', { name: 'nvim' })).toBeVisible();
	await expect
		.poll(async () => {
			const tray = (await shop.locator('[data-tray]').boundingBox())!;
			const can = (await fallen.boundingBox())!;
			return can.y + can.height / 2 > tray.y;
		})
		.toBe(true);
});

test('the can leaves its shelf behind the glass, and another one takes its place', async ({
	page
}) => {
	await open(page, '/#f1');
	const shop = page.locator('[data-room=vending]');
	const stock = shop.locator('[data-slot=cusana] [data-stock]');
	const place = () =>
		stock.evaluate((el) => {
			const { transform, opacity } = getComputedStyle(el);
			return transform === 'none' && opacity === '1';
		});
	await expect(shop.locator('[data-slot]')).toHaveCount(site.projects.length);
	await expect(async () => {
		await shop.getByRole('button', { name: 'Cusana' }).click();
		// The scene may still be on its way.
		await expect.poll(place, { timeout: 500, intervals: [20] }).toBe(false);
	}).toPass();
	await expect.poll(place).toBe(true);
	await expect(shop.locator('[data-shown] [data-drink]')).toBeVisible();
});

test('the next can comes to its shelf once, without a blink', async ({ page }) => {
	await open(page, '/#f1');
	const slot = page.locator('[data-room=vending] [data-slot=cusana]');
	/** Picks the can and looks at its place on the shelf, frame by frame. */
	const watch = () =>
		slot.evaluate(async (button: HTMLElement) => {
			const stock = button.querySelector('[data-stock]')!;
			const frames: { y: number; opacity: number }[] = [];
			button.click();
			for (const start = performance.now(); performance.now() - start < 1800;) {
				await new Promise(requestAnimationFrame);
				const { transform, opacity } = getComputedStyle(stock);
				frames.push({ y: new DOMMatrix(transform).m42, opacity: Number(opacity) });
			}
			return frames;
		});
	await expect(async () => {
		const frames = await watch();
		const down = frames.findLastIndex(({ y }) => y > 20);
		// Until the scene arrives nothing falls.
		expect(down).toBeGreaterThan(0);
		const next = frames.slice(down + 1).map(({ opacity }) => opacity);
		expect(next[0]).toBeLessThan(0.5);
		expect(next.at(-1)).toBe(1);
		expect(next).toEqual(next.toSorted((a, b) => a - b));
	}).toPass();
});

test('the can that is picked only falls, it never goes up', async ({ page, isMobile }) => {
	await open(page, '/#f1');
	await arrive(page);
	const slot = page.locator('[data-room=vending] [data-slot=seo-generator]');
	// The invitation makes them jump until somebody picks one.
	await page.locator('[data-slot=nvim]').click();
	await expect(async () => {
		if (!isMobile) await slot.hover();
		await page.waitForTimeout(400);
		// From the moment it is pressed until it is out of sight.
		const watching = slot.evaluate(
			(button) =>
				new Promise<number[]>((done) => {
					const can = button.querySelector('svg')!;
					const stock = button.querySelector('[data-stock]')!;
					const tops: number[] = [];
					const look = () => {
						if (getComputedStyle(stock).opacity !== '1' || tops.length > 400) return done(tops);
						tops.push(can.getBoundingClientRect().top);
						requestAnimationFrame(look);
					};
					button.addEventListener('pointerdown', look, { once: true });
				})
		);
		if (isMobile) await slot.tap();
		else await slot.click({ delay: 80 });
		const tops = await watching;
		expect(tops.at(-1)! - tops[0]!).toBeGreaterThan(80);
		const climbs = tops.map((top, i) => Math.max(...tops.slice(0, i + 1)) - top);
		expect(Math.max(...climbs)).toBeLessThan(1);
	}).toPass();
});

test('what was picked before leaves as the next one comes', async ({ page }) => {
	await page.clock.install();
	await open(page, '/#f1');
	const shop = page.locator('[data-room=vending]');
	const gone = shop.locator('[data-tray] [data-gone]');
	await shop.getByRole('button', { name: 'Cusana' }).click();
	await expect(shop.locator('[data-invite]')).toBeHidden();
	await expect(gone).toHaveCount(0);
	const before = shop.locator('[data-project=cusana]');
	// In the same instant, both are there: the old one on its way out, and nobody can press it.
	const both = await shop.evaluate(async (room) => {
		room.querySelector<HTMLElement>('[data-slot=nvim]')!.click();
		await new Promise(requestAnimationFrame);
		return ['cusana', 'nvim'].map((id) => {
			const panel = room.querySelector<HTMLElement>(`[data-project=${id}]`)!;
			return { seen: getComputedStyle(panel).display, inert: panel.inert };
		});
	});
	expect(both).toEqual([
		{ seen: 'flex', inert: true },
		{ seen: 'flex', inert: false }
	]);
	await expect(before).toBeHidden();
	await expect(gone).toHaveCount(1);
	await expect(gone).toBeHidden();
	await expect(shop.locator('[data-tray] [data-can]')).toBeVisible();
	// The can of before does not vanish: it is seen on its way to the floor, and only then it is gone.
	// It takes a third of a second, so the clock goes step by step: a slow computer would miss it.
	await page.clock.pauseAt(Date.now() + 2000);
	await expect(async () => {
		const old = (await shop.locator('[data-tray] [data-can]').elementHandle())!;
		await old.evaluate((can) => {
			const next = can.getAttribute('data-can') === 'nvim' ? 'cusana' : 'nvim';
			document.querySelector<HTMLElement>(`[data-room=vending] [data-slot=${next}]`)!.click();
		});
		const seen: number[] = [];
		for (let i = 0; i < 20; i++) {
			await page.clock.runFor(32);
			const place = await old.evaluate((can) => {
				const { transform, visibility } = getComputedStyle(can);
				return visibility === 'visible' ? new DOMMatrix(transform).m42 : null;
			});
			if (place !== null) seen.push(place);
		}
		await expect(gone).toBeHidden();
		expect(seen.length).toBeGreaterThan(3);
		expect(seen[0]).toBeLessThan(60);
		expect(seen.at(-1)).toBeGreaterThan(seen[0]! + 30);
	}).toPass();
});

test('the open can never covers what a project says', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await open(page, '/#f1');
	const shop = page.locator('[data-room=vending]');
	for (const width of [320, 360, 390, page.viewportSize()!.width]) {
		await page.setViewportSize({ width, height: 800 });
		for (const { short } of site.projects) {
			await shop.getByRole('button', { name: short }).click();
			const covered = await shop.locator('[data-shown]').evaluate((panel) => {
				const can = panel.querySelector('[data-drink]')!.getBoundingClientRect();
				// The words themselves, not the boxes they are in, which go from side to side.
				const words = [...panel.querySelectorAll('h3, p, a')].flatMap((el) => {
					const range = document.createRange();
					range.selectNodeContents(el);
					return el.matches('a') ? el.getBoundingClientRect() : [...range.getClientRects()];
				});
				return words.filter(
					(box) =>
						box.left < can.right &&
						box.right > can.left &&
						box.top < can.bottom &&
						box.bottom > can.top
				).length;
			});
			expect(covered, `${short} at ${width}`).toBe(0);
		}
	}
});

test('the picture of a project follows the mouse and goes back', async ({ page }) => {
	await open(page, '/#f1');
	const shop = page.locator('[data-room=vending]');
	await shop.getByRole('button', { name: 'Cusana' }).click();
	const frame = shop.locator('[data-shown] [data-frame]');
	await frame.scrollIntoViewIfNeeded();
	await arrive(page);
	/** How much it leans to each side: nothing while it is flat. */
	const lean = () =>
		frame.evaluate((el) => {
			const { m13, m23 } = new DOMMatrix(getComputedStyle(el).transform);
			return [m13, m23].map((side) => Math.round(side * 100));
		});
	const { x, y, width, height } = (await shop.locator('[data-projects]').boundingBox())!;
	await page.mouse.move(x + width * 0.95, y + height * 0.2);
	await expect.poll(async () => (await lean())[0]).toBeLessThan(-8);
	await page.mouse.move(x + width * 0.05, y + height * 0.2);
	await expect.poll(async () => (await lean())[0]).toBeGreaterThan(8);
	await page.mouse.move(1, 1);
	await expect.poll(async () => (await lean()).map(Math.abs)).toEqual([0, 0]);
});

test('every project is in the HTML, with its code', async ({ request }) => {
	const html = await (await request.get('/')).text();
	for (const { summary, repository } of site.projects) {
		expect(html).toContain(summary);
		expect(html).toContain(`href="${repository}"`);
	}
});
