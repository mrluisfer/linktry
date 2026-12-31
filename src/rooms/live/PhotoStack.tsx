'use client';

import { useState, type ReactNode } from 'react';
import type { Site } from '@content/schema.ts';
import { buzz } from '@/lib/haptics.ts';
import { useAfter } from '@/lib/use-after.ts';
import { Caption } from '@/ui/Caption.tsx';
import { Pill } from '@/ui/Go.tsx';
import styles from './Photos.module.css';
import { FLIGHT, Print } from './Print.tsx';

/** Each photo keeps its own, wherever it goes. */
const TILT = [-4, 6, -9, 11];

/** A pile of photos to go through with the button, or to spread over the wall as a collage. */
export function PhotoStack({ photos, children }: { photos: Site['photos']; children: ReactNode }) {
	/** From the one on top to the one below the others. */
	const [pile, setPile] = useState(() => photos.map((_, i) => i));
	const [flying, setFlying] = useState<number>();
	const [passed, setPassed] = useState(false);
	const top = pile[0]!;
	useAfter(FLIGHT, flying !== undefined && `photo ${flying}`, () => setFlying(undefined));

	const pass = () => {
		buzz(8);
		setPassed(true);
		setPile([...pile.slice(1), top]);
		if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setFlying(top);
	};
	const lift = (i: number) =>
		setPile((now) => (now[0] === i ? now : [i, ...now.filter((n) => n !== i)]));

	return (
		<>
			<div className={styles.wall}>
				{photos.map((photo, i) => (
					<Print
						key={photo.src}
						photo={photo}
						tilt={TILT[i % TILT.length]!}
						depth={pile.indexOf(i)}
						flight={flying === i ? 1 : undefined}
						onLift={() => lift(i)}
					/>
				))}
			</div>
			<p role="status" className="sr-only">
				{passed && photos[top]!.alt}
			</p>
			<Caption small title="From the front row">
				{children}
				<Pill onClick={pass}>Next photo</Pill>
			</Caption>
		</>
	);
}
