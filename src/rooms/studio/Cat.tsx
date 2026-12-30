'use client';

import { useEffect, useState } from 'react';
import { buzz } from '@/lib/haptics.ts';
import styles from './Desk.module.css';

const MEOW_LASTS = 1100;

export function Cat() {
	const [pets, setPets] = useState(0);
	const [meowing, setMeowing] = useState(false);

	useEffect(() => {
		if (pets === 0) return;
		const timer = setTimeout(() => setMeowing(false), MEOW_LASTS);
		return () => clearTimeout(timer);
	}, [pets]);

	return (
		<>
			<button
				type="button"
				aria-label="Pet the cat"
				className={styles.cat}
				onClick={() => {
					buzz([6, 40, 6]);
					setMeowing(true);
					setPets(pets + 1);
				}}
			>
				<svg viewBox="0 0 110 70" aria-hidden="true">
					<path
						className={`loop ${styles.tail}`}
						d="M14 58C-4 40 6 22 14 26"
						fill="none"
						stroke="#ff5c39"
						strokeWidth="9"
						strokeLinecap="round"
					/>
					<path
						fill="#ff5c39"
						d="M12 66c0-24 18-34 42-32 4-8 8-12 10-20l12 9h12l12-9c5 16 6 28 2 38 2 6 2 10 0 14Z"
					/>
					<g fill="none" stroke="#1b1626" strokeWidth="3" strokeLinecap="round">
						<path d="M72 40q4 4 8 0M88 40q4 4 8 0" />
					</g>
					<path fill="#1b1626" d="m81 47 3 3 3-3Z" />
					<path
						d="M30 42v10M41 39v10"
						stroke="#1b1626"
						strokeWidth="4"
						strokeLinecap="round"
						opacity=".5"
					/>
				</svg>
			</button>
			<span role="status" lang="ja" data-on={meowing || undefined} className={styles.meow}>
				ニャー
			</span>
		</>
	);
}
