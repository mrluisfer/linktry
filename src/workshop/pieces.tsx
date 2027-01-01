import type { CSSProperties, ReactNode } from 'react';
import building from '@/building/Building.module.css';
import floors from '@/building/Floor.module.css';
import { Eave, EavePaint } from '@/building/Eave.tsx';
import { Footer } from '@/building/Footer.tsx';
import { Garden } from '@/building/Garden.tsx';
import { Roof } from '@/building/Roof.tsx';
import { RoomFrame } from '@/building/RoomFrame.tsx';
import { content } from '@/lib/content.ts';
import { SoundButton } from '@/rooms/arcade/SoundButton.tsx';
import { Can } from '@/rooms/shop/Can.tsx';
import type { RoomProps } from '@/rooms/types.ts';
import { Brand, BRAND_IDS } from '@/ui/Brand.tsx';
import { Caption } from '@/ui/Caption.tsx';
import { Go, Pill } from '@/ui/Go.tsx';
import styles from './pieces.module.css';

/** Something to look at on its own, away from the building. */
export type Piece = {
	id: string;
	name: string;
	group: string;
	show: (props: RoomProps) => ReactNode;
};

const WALLS = ['cream', 'mustard', 'pink', 'coral', 'grape', 'teal', 'ink'];

/** The same thing on every wall it may hang from. */
function OnWalls({ children }: { children: ReactNode }) {
	return WALLS.map((wall) => (
		<section
			key={wall}
			className={styles.wall}
			style={
				{
					'--bg': `var(--${wall})`,
					'--fg': `var(--${['grape', 'teal', 'ink'].includes(wall) ? 'cream' : 'ink'})`
				} as CSSProperties
			}
		>
			<h2>{wall}</h2>
			<div className={styles.row}>{children}</div>
		</section>
	));
}

const parts: Omit<Piece, 'group'>[] = [
	{
		id: 'logo-badges',
		name: 'Logos on a key',
		show: () => (
			<OnWalls>
				{BRAND_IDS.filter((id) => id !== 'spotify-white').map((id) => (
					<span key={id} className={styles.logo}>
						<Brand id={id} badge />
						<small>{id}</small>
					</span>
				))}
			</OnWalls>
		)
	},
	{
		id: 'logos',
		name: 'Logos',
		show: () => (
			<OnWalls>
				{BRAND_IDS.map((id) => (
					<span key={id} className={styles.logo}>
						<Brand id={id} />
						<small>{id}</small>
					</span>
				))}
			</OnWalls>
		)
	},
	{
		id: 'captions',
		name: 'Captions',
		show: () => (
			<OnWalls>
				<Caption title="A title" text="And what it says about the room." />
				<Caption title="With a logo" mark={<Brand id="github" badge />} text="Before the title." />
				<Caption small title="Small" mark={<Brand id="youtube" badge />} text="For narrow rooms." />
				<Caption tag title="A label" />
			</OnWalls>
		)
	},
	{
		id: 'buttons',
		name: 'Buttons',
		show: () => (
			<OnWalls>
				{(['ink', 'line', 'cream', 'mustard', 'spotify'] as const).map((tone) => (
					<Go key={tone} href="#" tone={tone}>
						{tone}
					</Go>
				))}
				<Pill>Inside the room</Pill>
			</OnWalls>
		)
	},
	{
		id: 'cans',
		name: 'Cans',
		show: ({ site }) => (
			<div className={styles.cans}>
				{site.projects.map((project) => (
					<Can key={project.id} project={project} />
				))}
				{site.projects.map((project) => (
					<Can key={project.id} project={project} open />
				))}
				<Can project={{ color: '#ff9ad0', short: 'New' }} />
			</div>
		)
	},
	{
		id: 'volume',
		name: 'Volume',
		show: () => (
			<OnWalls>
				<SoundButton />
			</OnWalls>
		)
	}
];

/** The rooms come from the content, so a new one is here as soon as it is in the building. */
export const pieces: Piece[] = [
	...parts.map((part) => ({ ...part, group: 'Parts' })),
	...content.floors.flatMap((floor) =>
		floor.rooms.map((id) => ({
			id,
			name: id,
			group: `${floor.sign} ${floor.name}`,
			show: (props: RoomProps) => (
				<div className={building.building}>
					<div className={floors.rooms}>
						<RoomFrame id={id} {...props} />
					</div>
				</div>
			)
		}))
	),
	{
		id: 'roof',
		name: 'roof',
		group: 'Outside',
		show: ({ site }) => (
			<>
				<EavePaint />
				<Roof site={site} />
			</>
		)
	},
	{
		id: 'eave',
		name: 'eave',
		group: 'Outside',
		show: () => (
			<>
				<EavePaint />
				<Eave grand />
			</>
		)
	},
	{
		id: 'exit',
		name: 'exit',
		group: 'Outside',
		show: (props) => (
			<>
				<EavePaint />
				<Footer {...props} />
				<Garden />
			</>
		)
	},
	{ id: 'garden', name: 'garden', group: 'Outside', show: () => <Garden /> }
];
