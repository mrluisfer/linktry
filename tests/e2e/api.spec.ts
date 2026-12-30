import { expect, test } from '@playwright/test';

test('GET /api/profile is open and cached', async ({ request }) => {
	const res = await request.get('/api/profile');
	expect(res.headers()['access-control-allow-origin']).toBe('*');
	expect(res.headers()['cache-control']).toContain('s-maxage=3600');
	expect((await res.json()).profile.name).toBe('Luis Alvarez');
});
