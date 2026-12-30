'use client';

import { MotionButton, SkyButton } from './Controls.tsx';
import styles from './Panel.module.css';
import { useRide, type Stop } from './ride.ts';

export type PanelStop = { id: Stop; button: string; name: string };

/** The buttons of the elevator, always at hand. */
export function Panel({ stops }: { stops: PanelStop[] }) {
	const { stop } = useRide();
	return (
		<nav aria-label="Elevator" className={`glass ${styles.panel}`}>
			{stops.map(({ id, button, name }) => (
				<a
					key={id}
					href={`#${id}`}
					aria-label={name}
					aria-current={id === stop || undefined}
					className={styles.button}
				>
					{button}
				</a>
			))}
			<SkyButton className={styles.button} />
			<MotionButton className={styles.button} />
		</nav>
	);
}
