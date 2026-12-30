import { getLink } from '@/lib/lookup.ts';
import type { RoomProps } from '@/rooms/types.ts';
import { Caption } from '@/ui/Caption.tsx';
import styles from './GithubTower.module.css';

/** The building next door: one window for each of the last 135 days on GitHub. */
export function GithubTower({ site, github }: RoomProps) {
	return (
		<>
			<div className={styles.tower} aria-hidden="true">
				{github.days.map(({ date, level }, i) => (
					<span
						key={date}
						data-level={level}
						className={i % 7 === 3 ? `loop ${styles.flicker}` : undefined}
						style={i % 7 === 3 ? { animationDelay: `-${(i * 1.7) % 5}s` } : undefined}
					/>
				))}
			</div>
			<Caption
				small
				title="GitHub, next door"
				href={getLink(site, 'github').url}
				text={`Every lit window is a day I pushed code. ${github.followers} neighbors follow along.`}
			/>
		</>
	);
}
