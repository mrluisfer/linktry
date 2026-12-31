import { getProject } from '@/lib/lookup.ts';
import type { RoomProps } from '@/rooms/types.ts';
import { Caption } from '@/ui/Caption.tsx';
import { Go } from '@/ui/Go.tsx';
import { Keeper } from './Keeper.tsx';
import { SoundButton } from './SoundButton.tsx';
import styles from './LaReta.module.css';

const PAPERS = 32;
const RAYS = 30;
/** Plain triangles: a conic gradient holds the graphics card for a quarter of a second at first. */
const SUNBURST = Array.from({ length: RAYS }, (_, i) =>
	[i, i + 0.5]
		.map((at) => (at / RAYS) * Math.PI * 2)
		.map((turn) => `L${Math.cos(turn).toFixed(4)} ${Math.sin(turn).toFixed(4)}`)
		.join('')
)
	.map((edge) => `M0 0${edge}Z`)
	.join('');

/** A pitch to play on: flick the ball, or just tap it, and beat the keeper. */
export function LaReta({ site }: RoomProps) {
	const { name, url } = getProject(site, 'la-reta');
	return (
		<>
			<div data-pitch className={styles.pitch} aria-hidden="true">
				<svg
					viewBox="0 0 800 420"
					preserveAspectRatio="none"
					fill="none"
					stroke="#fff"
					strokeOpacity=".7"
					strokeWidth="5"
					className={styles.lines}
				>
					<path d="M400 0v420M800 60H650v260h150" />
					<ellipse cx="400" cy="190" rx="80" ry="80" />
				</svg>
				<div data-burst className={styles.burst} />
				<div data-burst className={styles.burst}>
					<svg data-rays className={styles.rays} viewBox="-1 -1 2 2">
						<path fill="var(--lime)" d={SUNBURST} />
					</svg>
				</div>
				<div className={styles.goal}>
					<div data-net className={styles.net} />
					<span data-post className={styles.post} />
					<span data-post className={styles.post} />
				</div>
				<Keeper />
			</div>
			<div className={styles.corner}>
				<p data-board className={styles.score} aria-live="polite">
					GOALS <span data-testid="goals">0</span>
				</p>
				<SoundButton />
			</div>
			{/* Above everything, and as big as it looks: what it does not cover stays clickable. */}
			<button type="button" data-ball aria-label="Kick the ball" className={styles.ball}>
				<span data-shadow className={styles.shadow} />
				<span className={`loop ${styles.ring}`} />
				<span className={`loop ${styles.hop}`}>
					<span data-body className={styles.body}>
						<span data-squash className={styles.body}>
							<svg data-roll viewBox="0 0 60 60" aria-hidden="true">
								<circle cx="30" cy="30" r="28" fill="#fff" stroke="#1b1626" strokeWidth="3.5" />
								<path
									fill="#1b1626"
									d="m30 19 10 7-4 12H24l-4-12ZM30 3l7 5-7 6-7-6ZM56 24l1 9-8-3-1-8ZM4 24l-1 9 8-3 1-8ZM44 53l-8 3 1-8 8-3ZM16 53l8 3-1-8-8-3Z"
								/>
							</svg>
						</span>
					</span>
				</span>
			</button>
			<div className={styles.hint} aria-hidden="true">
				Kick me!
			</div>
			<div data-result className={styles.result} aria-hidden="true" />
			{/* A goal, shouted like on the radio: the scene stretches the word over the whole pitch. */}
			<div className={styles.cheer} aria-hidden="true">
				<div data-shout className={styles.shout}>
					<span data-first lang="ja">
						ゴ
					</span>
					<span data-stretch className={styles.stretch}>
						<span data-note />
						<small data-english>GOOOAL!</small>
					</span>
					<span data-last lang="ja">
						ル!
					</span>
				</div>
				{Array.from({ length: PAPERS }, (_, i) => (
					<i key={i} data-paper className={styles.paper} />
				))}
			</div>
			<Caption
				title={name}
				text="I made an app to run pickup football. Flick the ball, beat the keeper."
			>
				<Go href={url}>Open La Reta</Go>
			</Caption>
		</>
	);
}
