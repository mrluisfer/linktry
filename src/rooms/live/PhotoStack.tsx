'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Image from 'next/image';
import * as m from 'motion/react-m';
import type { Site } from '@content/schema.ts';
import { buzz } from '@/lib/haptics.ts';
import { Caption } from '@/ui/Caption.tsx';
import { Pill } from '@/ui/Go.tsx';
import styles from './Photos.module.css';

/** How far (px) or how fast (px/s) a photo has to go to leave the hand. */
const FAR = 70;
const FAST = 500;
const FLIGHT = 320;

const TILT = [-4, 6, -9, 11];
const rest = (depth: number) => ({
	x: '0%',
	y: depth * 5,
	rotate: TILT[depth % TILT.length]!,
	scale: 1 - depth * 0.03
});

type Side = -1 | 1;

/** A pile of photos: throw the one on top to either side, or use the button. */
export function PhotoStack({ photos, children }: { photos: Site['photos']; children: ReactNode }) {
	const [passed, setPassed] = useState(0);
	const [flying, setFlying] = useState<{ src: string; side: Side }>();
	const top = photos[passed % photos.length]!;

	useEffect(() => {
		if (!flying) return;
		const timer = setTimeout(() => setFlying(undefined), FLIGHT);
		return () => clearTimeout(timer);
	}, [flying]);

	const pass = (side: Side) => {
		buzz(8);
		setPassed(passed + 1);
		if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setFlying({ src: top.src, side });
	};

	return (
		<>
			{photos.map((photo, i) => {
				const depth = (i - (passed % photos.length) + photos.length) % photos.length;
				const flight = flying?.src === photo.src ? flying : undefined;
				return (
					<m.div
						key={photo.src}
						data-top={depth === 0}
						className={styles.photo}
						style={{ zIndex: flight ? photos.length + 1 : photos.length - depth }}
						initial={false}
						animate={
							flight ? { x: `${flight.side * 150}%`, rotate: flight.side * 30 } : rest(depth)
						}
						transition={
							flight
								? { duration: FLIGHT / 1000, ease: 'easeIn' }
								: { type: 'spring', stiffness: 220, damping: 18 }
						}
						drag={depth === 0 ? 'x' : false}
						dragSnapToOrigin
						whileDrag={{ scale: 1.04 }}
						onDragEnd={(_, { offset, velocity }) => {
							const thrown = Math.abs(velocity.x) > FAST ? velocity.x : offset.x;
							if (Math.abs(thrown) > FAR) pass(thrown > 0 ? 1 : -1);
						}}
					>
						<Image
							src={photo.src}
							alt={photo.alt}
							width={600}
							height={600}
							sizes="240px"
							className={styles.print}
						/>
					</m.div>
				);
			})}
			<p role="status" className="sr-only">
				{passed > 0 && top.alt}
			</p>
			<Caption small title="From the front row">
				{children}
				<Pill onClick={() => pass(1)}>Next photo</Pill>
			</Caption>
		</>
	);
}
