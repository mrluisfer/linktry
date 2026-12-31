import type { CSSProperties } from 'react';
import { getLink } from '@/lib/lookup.ts';
import type { RoomProps } from '@/rooms/types.ts';
import { Brand } from '@/ui/Brand.tsx';
import { Caption } from '@/ui/Caption.tsx';
import styles from './GithubTower.module.css';

const COLUMNS = 15;

/** The building next door: one window for each of the last 135 days on GitHub. */
export function GithubTower({ site, github }: RoomProps) {
	const columns = Array.from({ length: COLUMNS }, (_, column) =>
		github.days.map((day, i) => ({ ...day, i })).filter(({ i }) => i % COLUMNS === column)
	);
	return (
		<>
			<div className={styles.tower} aria-hidden="true">
				{columns.map((days, column) => (
					<span
						key={column}
						className={`loop ${styles.column}`}
						style={{ '--column': column } as CSSProperties}
					>
						{days.map(({ date, level, i }) => (
							<span
								key={date}
								data-level={level}
								className={i % 23 === 3 ? `loop ${styles.flicker}` : undefined}
								style={i % 23 === 3 ? { animationDelay: `-${(i * 1.7) % 5}s` } : undefined}
							/>
						))}
					</span>
				))}
				<span className={`loop ${styles.glint}`} />
			</div>
			<Caption
				small
				title="GitHub, next door"
				mark={<Brand id="github" badge />}
				href={getLink(site, 'github').url}
				text={`Every lit window is a day I pushed code. ${github.followers} neighbors follow along.`}
			/>
		</>
	);
}
