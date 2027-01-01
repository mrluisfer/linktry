'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { buzz } from '@/lib/haptics.ts';
import styles from './BusinessCard.module.css';
import type { Tool } from './drawing.ts';
import { holdCard } from './hold-card.ts';
import { Tools } from './Tools.tsx';

function Face({ className, children }: { className?: string; children: ReactNode }) {
	return (
		<div data-face className={`${styles.face} ${className ?? ''}`}>
			{children}
			<svg
				data-sheet
				className={styles.sheet}
				viewBox="-50 -50 100 100"
				preserveAspectRatio="xMidYMid slice"
				aria-hidden="true"
			/>
			<span className={styles.light} aria-hidden="true">
				<span data-shine className={styles.shine} />
				<span data-shade className={styles.shade} />
			</span>
		</div>
	);
}

/**
 * A 名刺 that turns over when touched, towards the side where it was touched. It can also be left anywhere
 * in the room, and drawn on.
 */
export function FlipCard({ front, back }: { front: ReactNode; back: ReactNode }) {
	const [turned, setTurned] = useState(false);
	const [tool, setTool] = useState<Tool>();
	const holder = useRef<HTMLDivElement>(null);
	const card = useRef<ReturnType<typeof holdCard>>(null);

	useEffect(() => {
		const held = holdCard(holder.current!);
		card.current = held;
		return () => held.stop();
	}, []);

	return (
		<>
			<div ref={holder} data-tool={tool} className={styles.holder}>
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
						// A key also clicks, but nowhere in particular.
						const pointer = event.detail > 0;
						if (pointer && card.current?.moved()) return;
						buzz(10);
						setTurned(!turned);
						card.current?.flip(pointer ? event : undefined);
					}}
				/>
			</div>
			<Tools tool={tool} onTake={setTool} />
		</>
	);
}
