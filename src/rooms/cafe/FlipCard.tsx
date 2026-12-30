'use client';

import { useState, type ReactNode } from 'react';
import * as m from 'motion/react-m';
import { buzz } from '@/lib/haptics.ts';
import styles from './BusinessCard.module.css';

/** A 名刺 that turns over when touched. */
export function FlipCard({ front, back }: { front: ReactNode; back: ReactNode }) {
	const [turned, setTurned] = useState(false);
	return (
		<button
			type="button"
			aria-label="Turn the card over"
			aria-pressed={turned}
			className={styles.holder}
			onClick={() => {
				buzz(10);
				setTurned(!turned);
			}}
		>
			<m.span
				data-card
				className={styles.card}
				initial={false}
				animate={{ rotateY: turned ? 180 : 0 }}
				transition={{ type: 'spring', stiffness: 130, damping: 13 }}
			>
				<span className={styles.face}>{front}</span>
				<span className={`${styles.face} ${styles.back}`}>{back}</span>
			</m.span>
		</button>
	);
}
