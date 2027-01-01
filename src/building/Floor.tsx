import type { Floor as FloorData } from '@content/schema.ts';
import type { RoomProps } from '@/rooms/types.ts';
import concrete from './Concrete.module.css';
import { Eave } from './Eave.tsx';
import styles from './Floor.module.css';
import { RoomFrame } from './RoomFrame.tsx';

/** A floor: the eave that parts it from the one above, its name on the wall, and its rooms. */
export function Floor({
	floor,
	first = false,
	...props
}: RoomProps & { floor: FloorData; first?: boolean }) {
	return (
		<section
			id={floor.id}
			data-stop={floor.id}
			aria-labelledby={`${floor.id}-name`}
			className={styles.floor}
		>
			<div className={styles.eave}>
				<Eave grand={first} />
			</div>
			<div className={styles.plate}>
				<div className={`${concrete.wall} ${styles.wall}`} aria-hidden="true" />
				<span className={styles.sign}>{floor.sign}</span>
				<h2 id={`${floor.id}-name`} className={styles.name}>
					{floor.name}
					<span lang="ja" className={styles.jp}>
						{floor.jp}
					</span>
				</h2>
			</div>
			<div className={styles.rooms}>
				{floor.rooms.map((id) => (
					<RoomFrame key={id} id={id} {...props} />
				))}
			</div>
		</section>
	);
}
