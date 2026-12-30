import { content } from '@/lib/content.ts';
import { getGithubStats } from '@/lib/github.ts';
import { toPublicProfile } from '@/lib/public-profile.ts';

export const revalidate = 3600;

/** Luis's profile as data, open to any site: his portfolio reads it from here. */
export async function GET() {
	const github = await getGithubStats(content.githubUser, content.repositoryUrl);
	return Response.json(toPublicProfile(content, github), {
		headers: { 'Access-Control-Allow-Origin': '*' }
	});
}
