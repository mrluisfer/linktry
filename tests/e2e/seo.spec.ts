import { expect, test } from '@playwright/test';

const url = 'https://linktree-mrluisfer.vercel.app';

type Node = { '@type': string; sameAs?: string[]; name?: string };

test('every address points to the official site', async ({ page, request }) => {
	await page.goto('/');
	await expect(page).toHaveTitle('Luis Alvarez — Full Stack Developer');
	await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
		'href',
		new RegExp(`^${url}/?$`)
	);
	expect(await (await request.get('/sitemap.xml')).text()).toContain(`<loc>${url}`);
	expect(await (await request.get('/robots.txt')).text()).toContain(`${url}/sitemap.xml`);
	expect(await page.content()).not.toContain('bento-mrluisfer');
});

test('structured data describes Luis and his projects', async ({ page }) => {
	await page.goto('/');
	const json = await page.locator('script[type="application/ld+json"]').textContent();
	const graph: Node[] = JSON.parse(json!)['@graph'];
	const person = graph.find((node) => node['@type'] === 'Person');
	expect(person?.sameAs).toContain('https://github.com/mrluisfer');
	expect(person?.sameAs).toContain('https://mrluisfer.vercel.app/');
	expect(graph.filter((node) => node['@type'] === 'CreativeWork')).toHaveLength(6);
});

test('links shared on social networks carry a title and a description', async ({
	page,
	request
}) => {
	await page.goto('/');
	await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'profile');
	await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
		'content',
		'summary_large_image'
	);
	await expect(page.locator('meta[name="twitter:creator"]')).toHaveAttribute(
		'content',
		'@_mrluisfer'
	);
	expect((await request.get('/manifest.webmanifest')).status()).toBe(200);
});

test('the tab wears the logo of the day or of the night, as the browser does', async ({
	page,
	request
}) => {
	const worn = () =>
		page
			.locator('link[rel=icon]')
			.evaluateAll((links) =>
				links
					.filter((link) => matchMedia((link as HTMLLinkElement).media).matches)
					.map((link) => link.getAttribute('href'))
			);
	await page.emulateMedia({ colorScheme: 'light' });
	await page.goto('/');
	expect(await worn()).toEqual(['/icon.svg']);
	await page.emulateMedia({ colorScheme: 'dark' });
	expect(await worn()).toEqual(['/icon-night.svg']);
	for (const url of ['/icon.svg', '/icon-night.svg']) {
		const icon = await request.get(url);
		expect(icon.status()).toBe(200);
		expect(icon.headers()['content-type']).toContain('image/svg+xml');
	}
});

test('the picture for sharing exists and is described', async ({ page, request }) => {
	await page.goto('/');
	const meta = (property: string) =>
		page.locator(`meta[property="${property}"]`).getAttribute('content');
	const { pathname, search } = new URL((await meta('og:image'))!);
	const picture = await request.get(pathname + search);
	expect(picture.status()).toBe(200);
	expect(picture.headers()['content-type']).toBe('image/png');
	expect(await meta('og:image:width')).toBe('1200');
	expect(await meta('og:image:height')).toBe('630');
	expect(await meta('og:image:alt')).toBe(
		'Luis Alvarez on the rooftop sign of his building at night'
	);
});
