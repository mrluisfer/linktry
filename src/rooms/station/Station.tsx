import type { RoomProps } from '@/rooms/types.ts';
import { LineMap } from './LineMap.tsx';
import styles from './Station.module.css';
import { Stickers } from './Stickers.tsx';
import { Train } from './Train.tsx';

/** Tubes enough for the widest room, and which ones are old: a phone sees the first two and a bit. */
const TUBES = 7;
const OLD = [1, 4];

/** The platform of the building: the train stops here, and the map calls the wagon you want. */
export function Station({ site: { links } }: RoomProps) {
	return (
		<div className={styles.station}>
			<div className={styles.hall} aria-hidden="true">
				<Stickers />
				<span className={`loop ${styles.passing}`} />
				<span className={styles.pillars} />
				<span className={styles.bed} />
			</div>
			<Tubes onWall />
			<Nameboard />
			<Board stops={links.length} />
			<Train links={links} />
			<Tubes />
			<span className={styles.edge} aria-hidden="true" />
			<LineMap links={links} />
		</div>
	);
}

/**
 * Each tube twice, trembling at once: first its light on the wall, behind everything, and then the tube
 * itself, in front of the bars of the signs. The signs hang in between, so they read well.
 */
function Tubes({ onWall }: { onWall?: boolean }) {
	return (
		<div className={`${styles.tubes} ${onWall ? '' : styles.rail}`} aria-hidden="true">
			{Array.from({ length: TUBES }, (_, i) => (
				<span key={i} className={`${styles.lamp} ${OLD.includes(i) ? styles.old : ''}`}>
					<span className={`loop ${onWall ? styles.wash : styles.tube}`} />
				</span>
			))}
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
 * gets the focus. What it says here is also true without JavaScript. At its right, as on the boards of Japan,
 * the same news in Japanese, the track and how long the train is.
 */
function Board({ stops }: { stops: number }) {
	return (
		<div className={`${styles.hung} ${styles.board}`} aria-hidden="true">
			<div data-led className={styles.news}>
				<span>All aboard</span>
				<b>{stops} stops</b>
				<span>Pick yours on the map</span>
			</div>
			<div className={styles.side}>
				<span data-led-ja lang="ja" className={styles.now}>
					停車中
				</span>
				<span className={styles.platform}>
					<b>2</b>
					<span>
						<span lang="ja">番線</span>
						<br />
						Track
					</span>
				</span>
				<span>
					<span lang="ja">{stops}両</span> {stops} cars
				</span>
			</div>
		</div>
	);
}
