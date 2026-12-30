import type { RoomId, Site } from '@content/schema.ts';
import { getLink } from '@/lib/lookup.ts';
import { Caption } from '@/ui/Caption.tsx';
import { Go } from '@/ui/Go.tsx';
import { LaReta } from './arcade/LaReta.tsx';
import { Twitch } from './arcade/Twitch.tsx';
import { Video } from './arcade/Video.tsx';
import { BusinessCard } from './cafe/BusinessCard.tsx';
import { Coffee } from './cafe/Coffee.tsx';
import { Ship } from './cafe/Ship.tsx';
import { Vending } from './shop/Vending.tsx';
import { Desk } from './studio/Desk.tsx';
import { Figma } from './studio/Figma.tsx';
import { GithubTower } from './studio/GithubTower.tsx';
import { Leetcode } from './studio/Leetcode.tsx';
import { Portfolio } from './studio/Portfolio.tsx';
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

const link = (id: string) => (site: Site) => {
	const { label, url } = getLink(site, id);
	return [{ label, href: url }];
};

export const rooms: Record<RoomId, RoomDef> = {
	desk: {
		size: { s: 7, m: 6, h: 380, hm: 390 },
		bg: 'var(--grape)',
		fg: 'var(--cream)',
		scene: 'desk',
		Room: Desk
	},
	github: {
		size: { s: 5, m: 6, h: 380, hm: 340 },
		bg: '#1a1244',
		fg: 'var(--cream)',
		Room: GithubTower
	},
	portfolio: {
		size: { s: 6, m: 6, h: 230, hm: 210 },
		bg: 'var(--cream)',
		fg: 'var(--ink)',
		Room: Portfolio
	},
	figma: {
		size: { s: 3, m: 3, h: 230, hm: 210 },
		bg: '#1b796e',
		fg: 'var(--cream)',
		Room: Figma
	},
	leetcode: {
		size: { s: 3, m: 3, h: 230, hm: 210 },
		bg: 'var(--mustard)',
		fg: 'var(--ink)',
		scene: 'leetcode',
		Room: Leetcode
	},
	'la-reta': {
		size: { s: 8, m: 6, h: 480, hm: 400, rows: 2 },
		bg: '#2fb56e',
		fg: 'var(--ink)',
		scene: 'la-reta',
		Room: LaReta
	},
	twitch: {
		size: { s: 4, m: 6, h: 234, hm: 300 },
		bg: 'var(--pink)',
		fg: 'var(--ink)',
		Room: Twitch
	},
	video: {
		size: { s: 4, m: 6, h: 234, hm: 230 },
		bg: 'var(--ink)',
		fg: 'var(--cream)',
		Room: ({ site }) => <Video video={site.video} />
	},
	coffee: {
		size: { s: 5, m: 6, h: 380, hm: 370 },
		bg: '#6e53e5',
		fg: 'var(--cream)',
		Room: Coffee
	},
	ship: {
		size: { s: 4, m: 6, h: 380, hm: 320 },
		bg: '#ff7a45',
		fg: 'var(--ink)',
		Room: Ship
	},
	card: {
		size: { s: 3, m: 6, h: 380, hm: 270 },
		bg: 'var(--mustard)',
		fg: 'var(--ink)',
		Room: BusinessCard
	},
	vending: {
		size: { s: 12, m: 6, h: 540, hm: 930 },
		bg: 'transparent',
		fg: 'var(--ink)',
		scene: 'vending',
		Room: ({ site }) => <Vending projects={site.projects} />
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
