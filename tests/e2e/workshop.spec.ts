import { expect, test } from '@playwright/test';

test('the workshop stays at home: the published site does not have it', async ({ request }) => {
	for (const path of ['/workshop', '/workshop/logo-badges'])
		expect((await request.get(path)).status()).toBe(404);
});
