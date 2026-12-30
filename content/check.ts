import { existsSync } from 'node:fs';
import { posix } from 'node:path';
import { siteSchema, type Site } from './schema.ts';

function images(site: Site): [field: string, path: string][] {
	return [
		['portrait.src', site.portrait.src],
		...site.projects.map((item, i): [string, string] => [`projects.${i}.image`, item.image]),
		...site.photos.map((item, i): [string, string] => [`photos.${i}.src`, item.src]),
		['music.cover', site.music.cover]
	];
}

/** Lists what is wrong with the content, one line per problem. Empty means it can be published. */
export function checkContent(input: unknown, publicDir: string): string[] {
	const result = siteSchema.safeParse(input);
	if (!result.success) {
		return result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
	}
	return images(result.data)
		.map(([field, path]) => [field, posix.join(publicDir, path)] as const)
		.filter(([, file]) => !existsSync(file))
		.map(([field, file]) => `${field}: ${file} not found`);
}
