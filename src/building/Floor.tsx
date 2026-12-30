import type { Floor as FloorData } from '@content/schema.ts';
import type { RoomProps } from '@/rooms/types.ts';
import styles from './Floor.module.css';
import { RoomFrame } from './RoomFrame.tsx';

export function Floor({ floor, ...props }: RoomProps & { floor: FloorData }) {
	return (
		<section
			id={floor.id}
			data-stop={floor.id}
			aria-labelledby={`${floor.id}-name`}
			className={styles.floor}
		>
			<div className={styles.plate}>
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
