'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { buzz } from '@/lib/haptics.ts';
import styles from './Cat.module.css';
import { BONE, BONES, bend } from './tail.ts';
import { cry } from './voice.ts';

const MEOW_LASTS = 1100;
/** Left alone for this long, in milliseconds, he forgives everything and goes back to sleep. */
const GRUDGE = 3600;
const YAWN_LASTS = 1500;

/** How he takes it: one caress is fine, but he counts the ones in a row. */
const TEMPERS = [
	{ from: 7, mood: 'hiss', says: 'しゃー!', means: 'Back off!' },
	{ from: 5, mood: 'glare', says: 'ニャーー!', means: 'I was napping!' },
	{ from: 3, mood: 'peek', says: 'ニャ?', means: 'You again?' },
	{ from: 0, mood: 'asleep', says: 'ニャー', means: '' }
] as const;
const temperAt = (pets: number) => TEMPERS.find(({ from }) => pets >= from)!;

/** Each bone holds the next one, so a turn carries everything after it. */
const tail = bend(0).reduceRight<ReactNode>(
	(rest, angle, i) => (
		<g
			data-bone
			transform={`translate(${i === 0 ? '36 59' : `${BONE} 0`}) rotate(${angle.toFixed(2)})`}
		>
			<path
				d={`M0 0h${BONE}`}
				stroke={i > BONES - 6 ? '#fff1d9' : '#f04e2b'}
				strokeWidth={(10.4 - i * 0.2).toFixed(1)}
			/>
			{rest}
		</g>
	),
	null
);

function Eye({ side }: { side: 'left' | 'right' }) {
	return (
		<g transform={`translate(${side === 'left' ? -9 : 9} -1)`}>
			<g clipPath="url(#cat-eye)" className={styles.open} data-eye={side}>
				<circle r="5.4" fill="#ffe07a" />
				<g data-pupil>
					<ellipse className={styles.pupil} rx="1.9" ry="4.3" fill="#1b1626" />
				</g>
				<path
					className={styles.lid}
					d="M-9 0V-18H9V0Z"
					fill="#ff5c39"
					stroke="#1b1626"
					strokeWidth="2"
				/>
			</g>
			<path
				className={styles.shut}
				data-eye={side}
				d="M-4.6-.5q4.6 4.4 9.2 0"
				fill="none"
				stroke="#1b1626"
				strokeWidth="2.6"
				strokeLinecap="round"
			/>
		</g>
	);
}

export function Cat() {
	const [pets, setPets] = useState(0);
	const [meowing, setMeowing] = useState(false);
	const [yawning, setYawning] = useState(false);
	const { mood, says, means } = temperAt(pets);

	useEffect(() => {
		if (pets === 0) return;
		const hush = setTimeout(() => setMeowing(false), MEOW_LASTS);
		const forgive = setTimeout(() => {
			setYawning(temperAt(pets).mood !== 'asleep');
			setPets(0);
		}, GRUDGE);
		return () => {
			clearTimeout(hush);
			clearTimeout(forgive);
		};
	}, [pets]);

	useEffect(() => {
		if (!yawning) return;
		const timer = setTimeout(() => setYawning(false), YAWN_LASTS);
		return () => clearTimeout(timer);
	}, [yawning]);

	return (
		<div className={styles.perch}>
			<button
				type="button"
				data-cat
				data-mood={yawning ? 'yawn' : mood}
				data-meowing={meowing || undefined}
				aria-label="Pet the cat"
				className={styles.cat}
				onClick={() => {
					const next = temperAt(pets + 1).mood;
					buzz(next === 'hiss' ? [30, 20, 30, 20, 60] : [6, 40, 6]);
					if (next !== 'asleep') cry(next);
					setYawning(false);
					setMeowing(true);
					setPets(pets + 1);
				}}
			>
				<svg viewBox="0 0 120 76" aria-hidden="true">
					<clipPath id="cat-eye">
						<circle r="5.4" />
					</clipPath>
					<g fill="none" strokeLinecap="round">
						{tail}
					</g>
					<path
						className={styles.fur}
						fill="#f04e2b"
						d="M25 66l-8-7 9-3-7-9 10-1-4-10 11 2 0-11 9 6 4-11 8 8 7-10 5 10 9-8 3 11 8-4v37Z"
					/>
					<g className={`loop ${styles.body}`}>
						<path fill="#f04e2b" d="M27 66c-5-16 5-31 25-33 15-2 29 1 40 7 12 5 18 14 17 26Z" />
						<path fill="#ff5c39" d="M33 66c-2-13 6-22 17-21 10 1 15 10 13 21Z" />
						<path
							d="M56 35v8M64.5 34v9M73 35v7"
							stroke="#1b1626"
							strokeWidth="4"
							strokeLinecap="round"
							opacity=".45"
						/>
					</g>
					<path d="M84 63.5h9" stroke="#fff1d9" strokeWidth="7" strokeLinecap="round" />
					<g data-paw>
						<path d="M103 58v18" stroke="#ff5c39" strokeWidth="9" strokeLinecap="round" />
						<path d="M103 78.5v1.5" stroke="#fff1d9" strokeWidth="9" strokeLinecap="round" />
					</g>
					<g transform="translate(90 42)">
						<g className={`loop ${styles.nod}`}>
							<g data-head>
								{[-1, 1].map((side) => (
									<g key={side} transform={`scale(${side} 1)`}>
										<g className={styles.ear}>
											<g data-ear={side}>
												<path fill="#ff5c39" d="M18-3l-1.5-20c-.2-3-3-3.5-5-1.5L1-14Z" />
												<path fill="#ff9ad0" d="M14.5-10l-.8-9.5L7-13Z" />
											</g>
										</g>
									</g>
								))}
								<path
									fill="#ff5c39"
									d="M-20 2c-1-12 8-17.5 20-17.5S21-10 20 2C19 13 10 17 0 17S-19 13-20 2Z"
								/>
								<path
									d="M-5-13v4M0-14v6M5-13v4"
									stroke="#1b1626"
									strokeWidth="2.6"
									strokeLinecap="round"
									opacity=".45"
								/>
								<path
									d="M-15 6l-10-2M-15 9.5l-10 2M15 6l10-2M15 9.5l10 2"
									stroke="#1b1626"
									strokeWidth="1.3"
									strokeLinecap="round"
									opacity=".5"
								/>
								<ellipse cy="8.5" rx="8.5" ry="6" fill="#fff1d9" />
								<g className={styles.mouth}>
									<ellipse cy="11.5" rx="4" ry="4.6" fill="#7c1426" />
									<ellipse cy="14" rx="2.5" ry="1.9" fill="#ff9ad0" />
									<path
										className={styles.fangs}
										fill="#fff"
										d="M-3.2 8.6h2.2l-1.1 3.2ZM1 8.6h2.2l-1.1 3.2Z"
									/>
								</g>
								<path
									d="M0 5.5v2.5M-4.4 8q2.2 2.8 4.4 0 2.2 2.8 4.4 0"
									fill="none"
									stroke="#1b1626"
									strokeWidth="1.8"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
								<path fill="#1b1626" d="M-2.9 3h5.8L0 6.4Z" />
								<Eye side="left" />
								<Eye side="right" />
							</g>
						</g>
					</g>
					<g className={styles.sleep} fill="none" stroke="#fff1d9" strokeWidth="2.2">
						{[0, 1, 2].map((i) => (
							<path key={i} className={`loop ${styles.z}`} d="M112 20h6l-6 7h6" />
						))}
					</g>
				</svg>
			</button>
			<span role="status" lang="ja" data-on={meowing || undefined} className={styles.meow}>
				{says}
				{means && <small lang="en">{means}</small>}
			</span>
		</div>
	);
}
