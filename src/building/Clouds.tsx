'use client';

import { useState, type CSSProperties } from 'react';
import styles from './Sky.module.css';

const SHAPES = ['tall', 'wide', 'small'] as const;

type Cloud = {
	id: number;
	shape: (typeof SHAPES)[number];
	/** How far down the sky, in percent. */
	top: number;
	size: number;
	/** Seconds from one side to the other. */
	trip: number;
	/** How much of the trip it has already done when it appears. */
	at: number;
	/** The same, for who comes while the light goes up the left side: nothing large hides it. */
	early: number;
	opacity: number;
};

/** From the farthest to the nearest: what is far is smaller, paler, lower and slower. */
const LANES: Cloud[] = [
	{ id: 0, shape: 'small', top: 43, size: 0.42, trip: 320, at: 0.6, early: 0.5, opacity: 0.55 },
	{ id: 1, shape: 'wide', top: 35, size: 0.5, trip: 280, at: 0.72, early: 0.86, opacity: 0.72 },
	{ id: 2, shape: 'small', top: 12, size: 0.72, trip: 220, at: 0.85, early: 0.05, opacity: 0.9 },
	{ id: 3, shape: 'wide', top: 3, size: 0.8, trip: 190, at: 0.02, early: 0.04, opacity: 0.95 },
	{ id: 4, shape: 'tall', top: 8, size: 1, trip: 160, at: 0.33, early: 0.69, opacity: 1 }
];

const about = (value: number, spread: number) => value * (1 + (Math.random() * 2 - 1) * spread);

/** The next cloud of a lane, about to come in: as far as the one that left, but another one. */
function after({ id }: Cloud): Cloud {
	const lane = LANES[id % LANES.length]!;
	return {
		...lane,
		id: id + LANES.length,
		shape: SHAPES[Math.floor(Math.random() * SHAPES.length)]!,
		top: about(lane.top, 0.3),
		size: about(lane.size, 0.15),
		trip: about(lane.trip, 0.1),
		at: 0,
		early: 0
	};
}

/**
 * Each cloud crosses the sky once. When the last of it is out of the window its element goes away and
 * another one comes in at the other side, so there are always as many as lanes.
 */
export function Clouds() {
	const [clouds, setClouds] = useState(LANES);
	const replace = (gone: Cloud) =>
		setClouds((all) => all.map((cloud) => (cloud === gone ? after(cloud) : cloud)));

	return clouds.map((cloud) => (
		<div
			key={cloud.id}
			data-cloud={cloud.id}
			className={`loop keep ${styles.cloud} ${styles[cloud.shape]}`}
			style={
				{
					top: `${cloud.top}%`,
					opacity: cloud.opacity,
					'--size': cloud.size,
					'--trip': `${cloud.trip}s`,
					'--at': cloud.at,
					'--early': cloud.early
				} as CSSProperties
			}
			onAnimationEnd={() => replace(cloud)}
		/>
	));
}
