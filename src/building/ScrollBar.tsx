'use client';

import { useEffect, useRef } from 'react';
import { holdScroll } from './scroll-bar.ts';
import styles from './ScrollBar.module.css';

/**
 * The bar of the page, the same one in every browser: each of them lets its own be styled in a different way.
 * It goes over the page, so the sky and the garden reach the edge of the window. It is only for a mouse: the
 * page still scrolls with the wheel, the keys and the fingers, and that is what a screen reader uses.
 */
export function ScrollBar() {
	const rail = useRef<HTMLDivElement>(null);
	useEffect(() => holdScroll(rail.current!), []);
	return (
		<div ref={rail} data-scroll-bar aria-hidden="true" className={styles.rail}>
			<div className={styles.bar} />
		</div>
	);
}
