import fallback from '@content/github-fallback.json' with { type: 'json' };
import { site } from '@content/site.ts';
import type { GithubStats } from '@/lib/github.ts';
import { toPublicProfile } from '@/lib/public-profile.ts';

const json = toPublicProfile(site, fallback as GithubStats);

test('uses absolute image addresses', () => {
	const images = [
		json.profile.portrait.url,
		json.music.cover,
		...json.projects.map((p) => p.image)
	];
	for (const image of images) expect(image.startsWith(`${site.url}/`)).toBe(true);
});

test('carries every link and project', () => {
	expect(json.version).toBe(1);
	expect(json.links.map((l) => l.id)).toEqual(site.links.map((l) => l.id));
	expect(json.projects.map((p) => p.id)).toEqual(site.projects.map((p) => p.id));
});

test('says nothing about the building', () => {
	expect(JSON.stringify(json)).not.toMatch(/floors|rooms/);
});
