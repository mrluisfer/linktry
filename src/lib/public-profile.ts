import type { Link, Project, Site } from '@content/schema.ts';
import type { GithubStats } from './github.ts';

type SharedFields = 'name' | 'role' | 'description' | 'location' | 'email' | 'websiteUrl' | 'quote';

/** What /api/profile answers. Raise `version` when a field changes meaning or goes away. */
export type PublicProfile = {
	version: 1;
	profile: Pick<Site, SharedFields> & { portrait: { url: string; alt: string } };
	links: Link[];
	projects: Project[];
	music: Site['music'];
	video: Site['video'];
	github: { followers: number; stars: number };
};

export function toPublicProfile(site: Site, github: GithubStats): PublicProfile {
	const absolute = (path: string) => new URL(path, site.url).href;
	const { name, role, description, location, email, websiteUrl, quote, portrait } = site;
	return {
		version: 1,
		profile: {
			name,
			role,
			description,
			location,
			email,
			websiteUrl,
			quote,
			portrait: { url: absolute(portrait.src), alt: portrait.alt }
		},
		links: site.links,
		projects: site.projects.map((project) => ({ ...project, image: absolute(project.image) })),
		music: { ...site.music, cover: absolute(site.music.cover) },
		video: site.video,
		github: { followers: github.followers, stars: github.stars }
	};
}
