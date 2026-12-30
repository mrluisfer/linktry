'use client';

import { useEffect, useRef } from 'react';
import { MotionButton, SkyButton } from './Controls.tsx';
import styles from './Panel.module.css';
import { useRide, type Stop } from './ride.ts';

export type PanelStop = { id: Stop; button: string; name: string };

/** The buttons of the elevator, always at hand. */
export function Panel({ stops }: { stops: PanelStop[] }) {
	const { stop } = useRide();
	const panel = useRef<HTMLElement>(null);

	// Safari leaves the focus behind the panel, or on a wagon that has already gone by.
	useEffect(() => {
		const show = ({ target }: FocusEvent) => {
			if (!(target instanceof Element) || panel.current!.contains(target)) return;
			if (target.matches(':focus-visible')) {
				target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
			}
		};
		document.addEventListener('focusin', show);
		return () => document.removeEventListener('focusin', show);
	}, []);

	return (
		<nav ref={panel} aria-label="Elevator" className={`glass ${styles.panel}`}>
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
