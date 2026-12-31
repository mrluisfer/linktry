import { useEffect, useEffectEvent, useRef, useState } from 'react';
import Image from 'next/image';
import { useMotionValue } from 'motion/react';
import * as m from 'motion/react-m';
import type { Site } from '@content/schema.ts';
import { buzz } from '@/lib/haptics.ts';
import { holdToGrab } from '@/lib/hold-to-grab.ts';
import { keepIn, type Point } from './collage.ts';
import styles from './Photos.module.css';

/** How long a photo takes to go under the others (ms). */
export const FLIGHT = 320;

/** One photo: it stays wherever it is left, and always shows a quarter of itself. */
export function Print({
	photo,
	tilt,
	depth,
	flight,
	onLift
}: {
	photo: Site['photos'][number];
	tilt: number;
	/** How many photos it has on top. */
	depth: number;
	/** The side it is leaving to, on its way under the others. */
	flight?: -1 | 1;
	onLift: () => void;
}) {
	const place = useRef<HTMLDivElement>(null);
	const x = useMotionValue(0);
	const y = useMotionValue(0);
	/** Where it was when the hand took it; nothing while the page scrolls under a finger. */
	const start = useRef<Point>(undefined);
	const [held, setHeld] = useState(false);
	/** Out of the pile, a photo lies flat on the wall. */
	const [placed, setPlaced] = useState(false);

	const moveTo = (to: Point) => {
		const { offsetLeft, offsetTop, offsetWidth, offsetHeight, offsetParent } = place.current!;
		const at = keepIn(
			{ x: offsetLeft + to.x, y: offsetTop + to.y },
			{ width: offsetWidth, height: offsetHeight },
			{ width: offsetParent!.clientWidth, height: offsetParent!.clientHeight }
		);
		x.set(at.x - offsetLeft);
		y.set(at.y - offsetTop);
	};

	const onGrab = useEffectEvent((grabbed: boolean) => {
		setHeld(grabbed);
		if (!grabbed) return;
		buzz(8);
		onLift();
	});
	// On a narrower room, what was near the edge would be left outside.
	const onResize = useEffectEvent(() => placed && moveTo({ x: x.get(), y: y.get() }));
	useEffect(() => {
		const forget = holdToGrab(place.current!, (grabbed) => onGrab(grabbed));
		const resize = () => onResize();
		addEventListener('resize', resize);
		return () => {
			forget();
			removeEventListener('resize', resize);
		};
	}, []);

	return (
		<m.div
			ref={place}
			data-photo
			data-top={depth === 0}
			className={styles.photo}
			style={{ x, y, zIndex: flight ? 99 : 50 - depth }}
			onTap={onLift}
			onPanStart={(event, { offset }) => {
				const finger = 'pointerType' in event && event.pointerType === 'touch';
				// Up or down without waiting is a swipe, and it belongs to the page.
				const swipe = finger && !held && Math.abs(offset.y) >= Math.abs(offset.x);
				start.current = swipe ? undefined : { x: x.get(), y: y.get() };
				if (swipe) return;
				setHeld(true);
				setPlaced(true);
				onLift();
			}}
			onPan={(_, { offset }) => {
				const from = start.current;
				if (from) moveTo({ x: from.x + offset.x, y: from.y + offset.y });
			}}
			onPanEnd={() => setHeld(false)}
		>
			<m.figure
				className={styles.print}
				initial={false}
				animate={
					flight
						? { x: `${flight * 150}%`, rotate: flight * 30 }
						: {
								x: '0%',
								y: placed ? 0 : depth * 5,
								rotate: tilt,
								scale: held ? 1.05 : placed ? 1 : 1 - depth * 0.03
							}
				}
				transition={
					flight
						? { duration: FLIGHT / 1000, ease: 'easeIn' }
						: { type: 'spring', stiffness: 220, damping: 18 }
				}
			>
				<Image
					src={photo.src}
					alt={photo.alt}
					width={600}
					height={600}
					sizes="240px"
					className={styles.picture}
				/>
				<figcaption className={styles.title}>{photo.title}</figcaption>
			</m.figure>
		</m.div>
	);
}
