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
	expect((await request.get('/icon.svg')).status()).toBe(200);
});
