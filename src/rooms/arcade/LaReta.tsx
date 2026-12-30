import { getProject } from '@/lib/lookup.ts';
import type { RoomProps } from '@/rooms/types.ts';
import { Caption } from '@/ui/Caption.tsx';
import { Go } from '@/ui/Go.tsx';
import styles from './LaReta.module.css';

/** A pitch to play on: flick the ball, or just tap it, and beat the keeper. */
export function LaReta({ site }: RoomProps) {
	const { name, url } = getProject(site, 'la-reta');
	return (
		<>
			<div className={styles.pitch} aria-hidden="true">
				<svg
					viewBox="0 0 800 420"
					preserveAspectRatio="none"
					fill="none"
					stroke="#fff"
					strokeOpacity=".7"
					strokeWidth="5"
				>
					<path d="M400 0v420M800 60H650v260h150" />
					<ellipse cx="400" cy="190" rx="80" ry="80" />
				</svg>
				<div className={styles.goal} />
				<div data-keeper className={styles.keeper} />
			</div>
			<p className={styles.score} aria-live="polite">
				GOALS <span data-testid="goals">0</span>
			</p>
			<button type="button" data-ball aria-label="Kick the ball" className={styles.ball}>
				<svg viewBox="0 0 60 60" aria-hidden="true">
					<circle cx="30" cy="30" r="28" fill="#fff" stroke="#1b1626" strokeWidth="3.5" />
					<path
						fill="#1b1626"
						d="m30 19 10 7-4 12H24l-4-12ZM30 3l7 5-7 6-7-6ZM56 24l1 9-8-3-1-8ZM4 24l-1 9 8-3 1-8ZM44 53l-8 3 1-8 8-3ZM16 53l8 3-1-8-8-3Z"
					/>
				</svg>
			</button>
			<div data-result className={styles.result} aria-hidden="true" />
			<Caption
				title={name}
				text="I made an app to run pickup football. Flick the ball, beat the keeper."
			>
				<Go href={url}>Open La Reta</Go>
			</Caption>
		</>
	);
}
