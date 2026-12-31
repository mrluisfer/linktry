'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { buzz } from '@/lib/haptics.ts';
import styles from './BusinessCard.module.css';
import { holdCard } from './hold-card.ts';

function Face({ className, children }: { className?: string; children: ReactNode }) {
	return (
		<div data-face className={`${styles.face} ${className ?? ''}`}>
			{children}
			<span className={styles.light} aria-hidden="true">
				<span data-shine className={styles.shine} />
				<span data-shade className={styles.shade} />
			</span>
		</div>
	);
}

/** A 名刺 that turns over when touched, towards the side where it was touched. */
export function FlipCard({ front, back }: { front: ReactNode; back: ReactNode }) {
	const [turned, setTurned] = useState(false);
	const holder = useRef<HTMLDivElement>(null);
	const card = useRef<ReturnType<typeof holdCard>>(null);

	useEffect(() => {
		const held = holdCard(holder.current!);
		card.current = held;
		return () => held.stop();
	}, []);

	return (
		<div ref={holder} className={styles.holder}>
			<span data-shadow className={styles.shadow} />
			<div data-body className={styles.body}>
				<div data-card className={styles.card}>
					<Face>{front}</Face>
					<Face className={styles.back}>{back}</Face>
				</div>
			</div>
			<button
				type="button"
				aria-label="Turn the card over"
				aria-pressed={turned}
				className={styles.touch}
				onClick={(event) => {
					buzz(10);
					setTurned(!turned);
					// A key also clicks, but nowhere in particular.
					card.current?.flip(event.detail > 0 ? event : undefined);
				}}
			/>
		</div>
	);
}
