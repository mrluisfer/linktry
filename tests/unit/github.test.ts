import fallback from '@content/github-fallback.json' with { type: 'json' };
import { getGithubStats } from '@/lib/github.ts';

const repo = 'https://github.com/mrluisfer/linktry';
const now = new Date('2026-12-29T18:00:00Z');

type Mode = 'rejects' | '403' | 'empty body' | 'wrong shape';

function yearOfDays({ until = '2026-12-29' } = {}) {
	const last = Date.parse(`${until}T00:00:00Z`);
	return Array.from({ length: 368 }, (_, i) => ({
		date: new Date(last - (367 - i) * 86_400_000).toISOString().slice(0, 10),
		count: i % 9,
		level: i % 5
	}));
}

function mockGithub(
	options: {
		followers?: number;
		stars?: number;
		days?: unknown;
		contributions?: Mode;
		mode?: Mode;
	} = {}
) {
	const calls: { url: string; init?: RequestInit }[] = [];
	const failure = (mode: Mode) => {
		if (mode === 'rejects') return Promise.reject(new TypeError('fetch failed'));
		if (mode === '403')
			return Promise.resolve(Response.json({ message: 'limit' }, { status: 403 }));
		if (mode === 'empty body') return Promise.resolve(new Response(''));
		return Promise.resolve(
			Response.json({ followers: 'many', stargazers_count: null, contributions: {} })
		);
	};
	vi.stubGlobal('fetch', (input: string, init?: RequestInit) => {
		calls.push({ url: input, init });
		if (options.mode) return failure(options.mode);
		if (input.includes('/users/'))
			return Promise.resolve(Response.json({ followers: options.followers ?? 1 }));
		if (input.includes('/repos/'))
			return Promise.resolve(Response.json({ stargazers_count: options.stars ?? 1 }));
		if (options.contributions) return failure(options.contributions);
		return Promise.resolve(Response.json({ contributions: options.days ?? yearOfDays() }));
	});
	return calls;
}

afterEach(() => {
	vi.unstubAllGlobals();
	vi.unstubAllEnvs();
});

test('uses live numbers when GitHub answers', async () => {
	mockGithub({ followers: 90, stars: 13, days: yearOfDays() });
	const stats = await getGithubStats('mrluisfer', repo, now);
	expect(stats).toMatchObject({ followers: 90, stars: 13 });
	expect(stats.days).toHaveLength(135);
});

test('drops days that have not happened yet', async () => {
	mockGithub({ days: yearOfDays({ until: '2026-12-31' }) });
	const stats = await getGithubStats('mrluisfer', repo, now);
	expect(stats.days.at(-1)!.date).toBe('2026-12-29');
	expect(stats.days).toHaveLength(135);
});

test.each<Mode>(['rejects', '403', 'empty body', 'wrong shape'])(
	'falls back when GitHub answers with: %s',
	async (mode) => {
		mockGithub({ mode });
		expect(await getGithubStats('mrluisfer', repo, now)).toEqual(fallback);
	}
);

test('one failing source does not discard the others', async () => {
	mockGithub({ followers: 90, contributions: 'rejects' });
	expect(await getGithubStats('mrluisfer', repo, now)).toMatchObject({
		followers: 90,
		days: fallback.days
	});
});

test('keeps the saved days when the answer has fewer than the tower needs', async () => {
	mockGithub({ days: yearOfDays().slice(-20) });
	expect((await getGithubStats('mrluisfer', repo, now)).days).toEqual(fallback.days);
});

test('sends the token only to GitHub', async () => {
	vi.stubEnv('GITHUB_TOKEN', 'test-token');
	const calls = mockGithub();
	await getGithubStats('mrluisfer', repo, now);
	const authorized = calls.filter(({ init }) => new Headers(init?.headers).has('authorization'));
	expect(authorized.map(({ url }) => new URL(url).host)).toEqual([
		'api.github.com',
		'api.github.com'
	]);
	expect(calls).toHaveLength(3);
});
