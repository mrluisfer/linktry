import type { RoomId } from '@content/schema.ts';
import { LaReta } from './arcade/LaReta.tsx';
import { Twitch } from './arcade/Twitch.tsx';
import { Video } from './arcade/Video.tsx';
import { BusinessCard } from './cafe/BusinessCard.tsx';
import { Ship } from './cafe/Ship.tsx';
import { Tea } from '@/rooms/cafe/Tea.tsx';
import { Photos } from './live/Photos.tsx';
import { Stage } from './live/Stage.tsx';
import { Vending } from './shop/Vending.tsx';
import { Station } from './station/Station.tsx';
import { Desk } from './studio/Desk.tsx';
import { Figma } from './studio/Figma.tsx';
import { GithubTower } from './studio/GithubTower.tsx';
import { Leetcode } from './studio/Leetcode.tsx';
import { Portfolio } from './studio/Portfolio.tsx';
import type { RoomDef } from './types.ts';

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
	tea: {
		size: { s: 5, m: 6, h: 380, hm: 330 },
		// The wood of the table, where the words are. The drawing paints the wall.
		bg: '#7a4527',
		fg: 'var(--cream)',
		scene: 'tea',
		Room: Tea
	},
	ship: {
		size: { s: 4, m: 6, h: 380, hm: 320 },
		bg: '#8fd6f7',
		fg: 'var(--ink)',
		scene: 'ship',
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
		bg: '#0e0719',
		fg: 'var(--cream)',
		scene: 'stage',
		Room: Stage
	},
	photos: {
		size: { s: 5, m: 6, h: 460, hm: 430 },
		bg: 'var(--pink)',
		fg: 'var(--ink)',
		Room: Photos
	},
	train: {
		size: { s: 12, m: 6, h: 484, hm: 500 },
		bg: '#453970',
		fg: 'var(--cream)',
		scene: 'station',
		Room: Station
	}
};
