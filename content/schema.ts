import { z } from 'zod';

/** Every room of the building. Each one has its component in src/rooms/registry.tsx. */
export const ROOM_IDS = [
	'desk',
	'github',
	'portfolio',
	'figma',
	'leetcode',
	'la-reta',
	'twitch',
	'video',
	'tea',
	'ship',
	'card',
	'vending',
	'stage',
	'photos',
	'train'
] as const;

/** The link or project that a room opens: while the room is on a floor, it cannot go away. */
const DOORS: Partial<Record<(typeof ROOM_IDS)[number], { link: string } | { project: string }>> = {
	desk: { project: 'nvim' },
	github: { link: 'github' },
	figma: { link: 'figma' },
	leetcode: { link: 'leetcode' },
	'la-reta': { project: 'la-reta' },
	twitch: { link: 'twitch' },
	card: { link: 'linkedin' },
	photos: { link: 'instagram' }
};

const text = z.string().min(1);
const color = z.string().regex(/^#[0-9a-f]{6}$/i, 'use a color like #ff5c39');
const image = z.object({ src: text, alt: text });

const link = z.object({
	id: text,
	label: text,
	handle: text,
	url: z.url(),
	/** Shown next to the link when the number is kept by hand. */
	count: text.optional(),
	color
});

/** What is printed on the can of a project: they are drawn in src/rooms/shop/labels.tsx */
const canLabel = z.enum(['soda', 'peach', 'pixel', 'drip', 'striker', 'terminal']);
export type CanLabel = z.infer<typeof canLabel>;

const project = z.object({
	id: text,
	name: text,
	/** The label under the can: nine characters fit. */
	short: text.max(9),
	url: z.url(),
	/** Its code on GitHub. When there is nothing else to open, the same as `url`. */
	repository: z.url().optional(),
	summary: text,
	image: text,
	color,
	/** Without one, the can is of the `color` of the project, with its first letter. */
	can: canLabel.optional(),
	tech: z.array(text).optional(),
	year: z.number().int().optional(),
	longDescription: text.optional()
});

const floor = z.object({
	id: z.enum(['f4', 'f3', 'f2', 'f1', 'b1', 'b2']),
	sign: text,
	name: text,
	jp: text,
	rooms: z.array(z.enum(ROOM_IDS)).min(1)
});

type Report = {
	addIssue: (issue: { code: 'custom'; path: (string | number)[]; message: string }) => void;
};

function unique(
	report: Report,
	path: (string | number)[],
	ids: string[],
	seen = new Set<string>()
) {
	for (const id of ids) {
		if (seen.has(id)) report.addIssue({ code: 'custom', path, message: `"${id}" is repeated` });
		seen.add(id);
	}
}

export const siteSchema = z
	.object({
		/** Official address: canonical URL, sitemap and shared images derive from it. */
		url: z.url().refine((url) => !url.endsWith('/'), 'leave out the last slash'),
		name: text,
		role: text,
		/** The name as it is written in Japan. A dot parts it from the surname. */
		kana: text,
		/** What the lanterns of the roof say, a letter in each, and what it means. */
		welcome: z.object({ jp: text, en: text }),
		description: text,
		/** ISO country code, for search engines. */
		country: text.length(2),
		location: text,
		email: z.email(),
		websiteUrl: z.url(),
		repositoryUrl: z.url(),
		githubUser: text,
		quote: text,
		portrait: image,
		knowsAbout: z.array(text),
		links: z.array(link),
		/** The vending machine holds nine cans. */
		projects: z.array(project).min(1).max(9),
		/** The title is written on the white of the photo. */
		photos: z.array(image.extend({ title: text.max(28) })).min(2),
		music: z.object({ title: text, line: text, url: z.url(), count: text, cover: text }),
		video: z.object({ id: text, title: text, author: text }),
		floors: z.array(floor).min(1)
	})
	.superRefine((site, report) => {
		const links = site.links.map((item) => item.id);
		const projects = site.projects.map((item) => item.id);
		unique(report, ['links'], links);
		unique(report, ['projects'], projects);
		unique(
			report,
			['floors'],
			site.floors.map((item) => item.id)
		);
		const rooms = new Set<string>();
		site.floors.forEach((item, i) => unique(report, ['floors', i, 'rooms'], item.rooms, rooms));
		for (const room of rooms) {
			const door = DOORS[room as RoomId];
			if (!door) continue;
			const [path, id, ids] =
				'link' in door ? ['links', door.link, links] : ['projects', door.project, projects];
			if (!ids.includes(id)) {
				const message = `"${id}" is required by the room "${room}"`;
				report.addIssue({ code: 'custom', path: [path], message });
			}
		}
	});

export type Site = z.infer<typeof siteSchema>;
export type Link = z.infer<typeof link>;
export type Project = z.infer<typeof project>;
export type Floor = z.infer<typeof floor>;
export type FloorId = Floor['id'];
export type RoomId = (typeof ROOM_IDS)[number];
