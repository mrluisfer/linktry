import type { Link, Project, Site } from '@content/schema.ts';

function pick<T extends { id: string }>(items: T[], id: string): T {
	const item = items.find((candidate) => candidate.id === id);
	if (!item) throw new Error(`"${id}" is not in content/site.ts`);
	return item;
}

export const getLink = (site: Site, id: string): Link => pick(site.links, id);
export const getProject = (site: Site, id: string): Project => pick(site.projects, id);
