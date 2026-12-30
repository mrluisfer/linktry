'use client';

import type { ReactNode } from 'react';
import styles from './Train.module.css';

/** What shows of the train. It can be moved by hand while it waits. */
export function Platform({ children }: { children: ReactNode }) {
	return (
		<nav
			aria-label="All my links"
			data-train
			className={styles.platform}
			onFocus={({ target }) => {
				// Safari looks for the wagon before the train stops, so it has to look again.
				if (target.matches(':focus-visible')) {
					target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
				}
			}}
		>
			{children}
		</nav>
	);
}
