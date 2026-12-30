import type { RoomId, Site } from '@content/schema.ts';
import { getLink, getProject } from '@/lib/lookup.ts';
import { Caption } from '@/ui/Caption.tsx';
import { Go } from '@/ui/Go.tsx';
import type { RoomDef, RoomProps } from './types.ts';

type Door = { label: string; href: string };

function plain(title: string, doors: (site: Site) => Door[]) {
	return function PlainRoom({ site }: RoomProps) {
		return (
			<Caption title={title}>
				{doors(site).map((door) => (
					<Go key={door.href} href={door.href}>
						{door.label}
					</Go>
				))}
			</Caption>
		);
	};
}

const cover = (id: string) =>
	function PlainCover({ site }: RoomProps) {
		const { label, url } = getLink(site, id);
		return <Caption small title={label} href={url} />;
	};

const link = (id: string) => (site: Site) => {
	const { label, url } = getLink(site, id);
	return [{ label, href: url }];
};
const project = (id: string) => (site: Site) => {
	const { name, url } = getProject(site, id);
	return [{ label: name, href: url }];
};

export const rooms: Record<RoomId, RoomDef> = {
	desk: {
		size: { s: 7, m: 6, h: 380, hm: 390 },
		bg: 'var(--grape)',
		fg: 'var(--cream)',
		Room: plain('Desk', project('nvim'))
	},
	github: {
		size: { s: 5, m: 6, h: 380, hm: 340 },
		bg: '#1a1244',
		fg: 'var(--cream)',
		Room: plain('GitHub', link('github'))
	},
	portfolio: {
		size: { s: 6, m: 6, h: 230, hm: 210 },
		bg: 'var(--cream)',
		fg: 'var(--ink)',
		Room: plain('Portfolio', (site) => [{ label: 'Portfolio', href: site.websiteUrl }])
	},
	figma: {
		size: { s: 3, m: 3, h: 230, hm: 210 },
		bg: '#1b796e',
		fg: 'var(--cream)',
		Room: cover('figma')
	},
	leetcode: {
		size: { s: 3, m: 3, h: 230, hm: 210 },
		bg: 'var(--mustard)',
		fg: 'var(--ink)',
		Room: cover('leetcode')
	},
	'la-reta': {
		size: { s: 8, m: 6, h: 480, hm: 400, rows: 2 },
		bg: '#2fb56e',
		fg: 'var(--ink)',
		Room: plain('La Reta', project('la-reta'))
	},
	twitch: {
		size: { s: 4, m: 6, h: 234, hm: 300 },
		bg: 'var(--pink)',
		fg: 'var(--ink)',
		Room: plain('Twitch', link('twitch'))
	},
	video: {
		size: { s: 4, m: 6, h: 234, hm: 230 },
		bg: 'var(--ink)',
		fg: 'var(--cream)',
		Room: plain('Video', (site) => [
			{ label: site.video.author, href: `https://www.youtube.com/watch?v=${site.video.id}` }
		])
	},
	coffee: {
		size: { s: 5, m: 6, h: 380, hm: 370 },
		bg: '#6e53e5',
		fg: 'var(--cream)',
		Room: plain('Coffee', (site) => [{ label: 'Email me', href: `mailto:${site.email}` }])
	},
	ship: {
		size: { s: 4, m: 6, h: 380, hm: 320 },
		bg: '#ff7a45',
		fg: 'var(--ink)',
		Room: plain('Ship', () => [])
	},
	card: {
		size: { s: 3, m: 6, h: 380, hm: 270 },
		bg: 'var(--mustard)',
		fg: 'var(--ink)',
		Room: plain('LinkedIn', link('linkedin'))
	},
	vending: {
		size: { s: 12, m: 6, h: 540, hm: 930 },
		bg: '#bfe9ff',
		fg: 'var(--ink)',
		Room: plain('Shop', (site) =>
			site.projects.map(({ name, url }) => ({ label: name, href: url }))
		)
	},
	stage: {
		size: { s: 7, m: 6, h: 460, hm: 420 },
		bg: '#1a1030',
		fg: 'var(--cream)',
		Room: plain('Stage', link('spotify'))
	},
	photos: {
		size: { s: 5, m: 6, h: 460, hm: 430 },
		bg: 'var(--pink)',
		fg: 'var(--ink)',
		Room: plain('Photos', link('instagram'))
	},
	train: {
		size: { s: 12, m: 6, h: 350, hm: 340 },
		bg: '#3a2f5c',
		fg: 'var(--cream)',
		Room: plain('Train', (site) => site.links.map(({ label, url }) => ({ label, href: url })))
	}
};
