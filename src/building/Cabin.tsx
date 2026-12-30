'use client';

import Image from 'next/image';
import { SceneHost } from '@/motion/SceneHost.tsx';
import styles from './Cabin.module.css';
import { useRide, type Stop } from './ride.ts';

const ARROWS = { up: ' ▲', down: ' ▼' };

/** Luis riding along in the shaft. Decoration: the panel and the guide do the real work. */
export function Cabin({ portrait, signs }: { portrait: string; signs: Record<Stop, string> }) {
	const { stop, moving, direction } = useRide();
	return (
		<div className={styles.shaft} aria-hidden="true">
			<SceneHost data-cabin data-doors={moving ? 'closed' : 'open'} className={styles.cabin}>
				<div className={styles.led}>
					{signs[stop]}
					{direction && ARROWS[direction]}
				</div>
				<div className={styles.car}>
					<Image src={portrait} alt="" fill sizes="80px" className={`loop ${styles.luis}`} />
					<span className={styles.door} />
					<span className={styles.door} />
				</div>
			</SceneHost>
		</div>
	);
}
