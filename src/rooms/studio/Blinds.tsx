'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import styles from './Portfolio.module.css';

const SLATS = Array.from({ length: 8 }, (_, i) => ({ '--i': i }) as CSSProperties);

/** They open with the cursor or the keyboard. Without a cursor, when they reach the middle. */
export function Blinds() {
	const root = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const blinds = root.current!;
		if (matchMedia('(hover: hover)').matches) return;
		const middle = new IntersectionObserver(
			([entry]) => blinds.toggleAttribute('data-open', entry!.isIntersecting),
			{ rootMargin: '-42% 0px' }
		);
		middle.observe(blinds);
		return () => middle.disconnect();
	}, []);
	return (
		<div ref={root} className={styles.blinds} aria-hidden="true">
			{SLATS.map((style, i) => (
				<span key={i} data-slat className={styles.slat} style={style} />
			))}
		</div>
	);
}
