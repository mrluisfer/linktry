'use client';

import { useState, type ReactNode } from 'react';
import * as m from 'motion/react-m';
import { buzz } from '@/lib/haptics.ts';
import styles from './BusinessCard.module.css';

/** A 名刺 that turns over when touched. */
export function FlipCard({ front, back }: { front: ReactNode; back: ReactNode }) {
	const [turned, setTurned] = useState(false);
	return (
		<div className={styles.holder}>
			<m.div
				data-card
				className={styles.card}
				initial={false}
				animate={{ rotateY: turned ? 180 : 0 }}
				transition={{ type: 'spring', stiffness: 130, damping: 13 }}
			>
				<div className={styles.face}>{front}</div>
				<div className={`${styles.face} ${styles.back}`}>{back}</div>
			</m.div>
			<button
				type="button"
				aria-label="Turn the card over"
				aria-pressed={turned}
				className={styles.touch}
				onClick={() => {
					buzz(10);
					setTurned(!turned);
				}}
			/>
		</div>
	);
}
