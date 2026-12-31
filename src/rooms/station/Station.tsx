import type { RoomProps } from '@/rooms/types.ts';
import { LineMap } from './LineMap.tsx';
import styles from './Station.module.css';
import { Train } from './Train.tsx';

/** The platform of the building: the train stops here, and the map calls the wagon you want. */
export function Station({ site: { links } }: RoomProps) {
	return (
		<div className={styles.station}>
			<div className={styles.hall} aria-hidden="true">
				<span className={`loop ${styles.passing}`} />
				<span className={styles.pillars} />
				<span className={styles.bed} />
			</div>
			<Nameboard />
			<Board stops={links.length} />
			<Train links={links} />
			<span className={styles.edge} aria-hidden="true" />
			<LineMap links={links} />
		</div>
	);
}

/** The name of the stop, and what is on each side of it. */
function Nameboard() {
	return (
		<div className={`${styles.hung} ${styles.nameboard}`} aria-hidden="true">
			<b lang="ja">ルイス</b>
			<small>Luis</small>
			<span className={styles.bar} />
			<span className={styles.next}>
				<span>← Code</span>
				<span>Music →</span>
			</span>
		</div>
	);
}

/**
 * Says what is on the platform: station.scene.ts writes it. For the eyes only, since the wagon itself
 * gets the focus. What it says here is also true without JavaScript.
 */
function Board({ stops }: { stops: number }) {
	return (
		<div data-led className={`${styles.hung} ${styles.board}`} aria-hidden="true">
			<span>All aboard</span>
			<b>{stops} stops</b>
			<span>Pick yours on the map</span>
		</div>
	);
}
