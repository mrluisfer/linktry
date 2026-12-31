import { expect, test } from '@playwright/test';

const BUDGET_KB = 220;

test('the first load stays within its JavaScript budget and logs no errors', async ({ page }, {
	project
}) => {
	test.skip(project.name !== 'phone', 'Only Chrome reports compressed sizes');
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));
	page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));

	const chrome = await page.context().newCDPSession(page);
	await chrome.send('Network.enable');
	const scripts = new Set<string>();
	let bytes = 0;
	chrome.on('Network.responseReceived', ({ requestId, type }) => {
		if (type === 'Script') scripts.add(requestId);
	});
	chrome.on('Network.loadingFinished', ({ requestId, encodedDataLength }) => {
		if (scripts.has(requestId)) bytes += encodedDataLength;
	});

	await page.goto('/', { waitUntil: 'load' });
	await page.waitForTimeout(2000);
	expect(scripts.size).toBeGreaterThan(0);
	expect(bytes / 1024).toBeLessThanOrEqual(BUDGET_KB);
	expect(errors).toEqual([]);
});

// Past eight stops, or with mixed colors, Chrome paints a gradient with a program of its own, slow to
// prepare: the first visit to a floor froze while it did. Several layers of fewer stops look the same.
test('no gradient has more than eight stops or mixes its colors', async ({ page }) => {
	await page.goto('/');
	const long = await page.evaluate(() => {
		/** By the commas that are not inside a parenthesis. */
		const split = (list: string) => list.split(/,\s*(?![^()]*(?:\([^()]*\)[^()]*)*\))/);
		const found = new Set<string>();
		for (const element of document.querySelectorAll('*'))
			for (const pseudo of [null, '::before', '::after']) {
				const style = getComputedStyle(element, pseudo);
				for (const image of [...split(style.backgroundImage), ...split(style.maskImage)]) {
					const [, kind, inside] = image.match(/^([\w-]*gradient)\((.*)\)$/) ?? [];
					if (!kind || !inside) continue;
					// `red 10% 20%` is two stops, and a color alone is one.
					const stops = split(inside)
						.map((part) => part.match(/^[\w-]+\([^)]*\)\s*(.*)$/)?.[1])
						.filter((places) => places !== undefined)
						.flatMap((places) => places.split(' '));
					// Chrome adds one at each end that has none.
					const ends = kind.startsWith('repeating')
						? 0
						: Number(!/^(0\D*)?$/.test(stops[0]!)) +
							Number(!/^(100%|360deg)?$/.test(stops.at(-1)!));
					if (stops.length + ends > 8 || inside.includes('color('))
						found.add(`${element.className}${pseudo ?? ''}: ${stops.length + ends}`);
				}
			}
		return [...found];
	});
	expect(long).toEqual([]);
});
