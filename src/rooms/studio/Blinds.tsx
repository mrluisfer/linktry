'use client';

import { useEffect, useEffectEvent, useRef, useState, type CSSProperties } from 'react';
import { buzz } from '@/lib/haptics.ts';
import { useAfter } from '@/lib/use-after.ts';
import { holdChain } from './chain.ts';
import styles from './Portfolio.module.css';

const SLATS = 9;
const OPEN_FOR = 10_000;

/**
 * Pull the chain, with a click or by hand, and they go up slat by slat until none is left in the way.
 * After a while they come down on their own.
 */
export function Blinds() {
	const [open, setOpen] = useState(false);
	const [pulls, setPulls] = useState(0);
	const button = useRef<HTMLButtonElement>(null);

	const pull = () => {
		buzz([6, 40, 10]);
		setOpen(!open);
	};
	const onPull = useEffectEvent(pull);
	useEffect(() => holdChain(button.current!, () => onPull()), []);
	useAfter(OPEN_FOR, open, () => setOpen(false));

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
				<span data-rail className={styles.rail} style={{ '--i': SLATS } as CSSProperties} />
				<span className={styles.head} />
			</div>
			<button
				ref={button}
				type="button"
				aria-label={open ? 'Close the blinds' : 'Open the blinds'}
				className={styles.pull}
				onClick={() => {
					pull();
					setPulls(pulls + 1);
				}}
			>
				<span className={`loop ${styles.sway}`}>
					<span data-reach className={styles.reach}>
						{/* A new key starts the tug again. */}
						<span key={pulls} data-chain className={pulls > 0 ? styles.tugged : styles.chain}>
							<span data-drop className={styles.drop} />
						</span>
					</span>
				</span>
			</button>
		</>
	);
}
