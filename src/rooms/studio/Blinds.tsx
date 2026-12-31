'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { buzz } from '@/lib/haptics.ts';
import styles from './Portfolio.module.css';

const SLATS = 9;
const OPEN_FOR = 10_000;

/** Pull the chain and they go up, slat by slat. After a while they come down on their own. */
export function Blinds() {
	const [open, setOpen] = useState(false);
	const [pulls, setPulls] = useState(0);

	useEffect(() => {
		if (!open) return;
		const timer = setTimeout(() => setOpen(false), OPEN_FOR);
		return () => clearTimeout(timer);
	}, [open]);

	return (
		<>
			<div
				data-open={open || undefined}
				className={styles.blinds}
				style={{ '--slats': SLATS } as CSSProperties}
				aria-hidden="true"
			>
				{Array.from({ length: SLATS }, (_, i) => (
					<span key={i} data-slat className={styles.slat} style={{ '--i': i } as CSSProperties} />
				))}
				<span className={styles.cord} />
				<span className={styles.cord} />
				<span className={styles.rail} style={{ '--i': SLATS } as CSSProperties} />
				<span className={styles.head} />
			</div>
			<button
				type="button"
				aria-label={open ? 'Close the blinds' : 'Open the blinds'}
				className={styles.pull}
				onClick={() => {
					buzz([6, 40, 10]);
					setOpen(!open);
					setPulls(pulls + 1);
				}}
			>
				<span className={`loop ${styles.sway}`}>
					{/* A new key starts the tug again. */}
					<span key={pulls} className={pulls > 0 ? styles.tugged : styles.chain} />
				</span>
			</button>
		</>
	);
}
