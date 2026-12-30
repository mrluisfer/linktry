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
