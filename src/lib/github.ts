import { z } from 'zod';
import saved from '@content/github-fallback.json';

const HOUR = 3600;
/** Windows in the tower next door: 15 columns of 9. */
const DAYS = 135;

const daySchema = z.object({
	date: z.iso.date(),
	count: z.number(),
	level: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)])
});
const userSchema = z.object({ followers: z.number() });
const repoSchema = z.object({ stargazers_count: z.number() });
const contributionsSchema = z.object({ contributions: z.array(daySchema) });

export type GithubDay = z.infer<typeof daySchema>;
export type GithubStats = { followers: number; stars: number; days: GithubDay[] };

const fallback = z
	.object({ followers: z.number(), stars: z.number(), days: z.array(daySchema).length(DAYS) })
	.parse(saved) satisfies GithubStats;

async function read<T>(url: string, schema: z.ZodType<T>, headers?: HeadersInit): Promise<T> {
	const response = await fetch(url, {
		headers,
		next: { revalidate: HOUR },
		signal: AbortSignal.timeout(4000)
	});
	if (!response.ok) throw new Error(`${response.status} ${url}`);
	return schema.parse(await response.json());
}

/** The last 135 days up to today. The API also lists days that have not happened yet. */
function latest(days: GithubDay[], now: Date): GithubDay[] {
	const today = now.toISOString().slice(0, 10);
	const past = days.filter((day) => day.date <= today).slice(-DAYS);
	return past.length === DAYS ? past : fallback.days;
}

/** Live numbers, refreshed every hour. Whatever does not answer keeps its saved value. */
export async function getGithubStats(
	user: string,
	repositoryUrl: string,
	now = new Date()
): Promise<GithubStats> {
	const token = process.env.GITHUB_TOKEN;
	const headers: HeadersInit = {
		Accept: 'application/vnd.github+json',
		...(token ? { Authorization: `Bearer ${token}` } : {})
	};
	const slug = new URL(repositoryUrl).pathname.slice(1);

	const [profile, repo, year] = await Promise.allSettled([
		read(`https://api.github.com/users/${user}`, userSchema, headers),
		read(`https://api.github.com/repos/${slug}`, repoSchema, headers),
		read(`https://github-contributions-api.jogruber.de/v4/${user}?y=last`, contributionsSchema)
	]);

	return {
		followers: profile.status === 'fulfilled' ? profile.value.followers : fallback.followers,
		stars: repo.status === 'fulfilled' ? repo.value.stargazers_count : fallback.stars,
		days: year.status === 'fulfilled' ? latest(year.value.contributions, now) : fallback.days
	};
}
