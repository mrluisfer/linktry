import type { RoomProps } from '@/rooms/types.ts';
import { Caption } from '@/ui/Caption.tsx';
import styles from './Ship.module.css';
import { BOAT_LAYER, outline, SEA } from './waves.ts';

/** Wide enough for the first instant of the sea in any room; the scene then measures its own. */
const WIDEST = 780;
const GULLS = [styles.first, styles.second, styles.third];

/** A boat on an open sea. Without its scene everything is already there, just still. */
export function Ship({ site }: RoomProps) {
	return (
		<>
			<div className={styles.view} aria-hidden="true">
				<span className={styles.sun} />
				<svg className={styles.clouds} viewBox="0 0 400 60" preserveAspectRatio="xMidYMax slice">
					<path d="M18 60c-2-12 14-18 24-11 4-16 30-19 38-4 12-7 30-1 30 15ZM262 60c0-9 11-13 19-8 5-12 25-13 31-1 10-5 24 0 24 9Z" />
				</svg>
				<div className={styles.horizon} />
				{SEA.map(({ top, swells }, i) => (
					<div key={top} className={styles.layer}>
						{i === BOAT_LAYER && (
							<>
								<Glints />
								<div className={styles.water} style={{ top: `${top * 100}%` }}>
									<Boat />
								</div>
							</>
						)}
						<div
							data-swell
							className={styles.swell}
							style={{ top: `${top * 100}%`, clipPath: outline(swells, WIDEST, 0) }}
						>
							<div data-deep style={{ clipPath: outline(swells, WIDEST, 0, true) }} />
						</div>
					</div>
				))}
				{/* Last on purpose: what is painted over a moving layer needs a layer of its own. */}
				{GULLS.map((name, i) => (
					<Gull key={i} className={name} />
				))}
			</div>
			<Caption top small title={site.quote} />
		</>
	);
}

/** The sun on the water, behind the boat. */
function Glints() {
	return (
		<div className={styles.glints}>
			{[0, 1, 2, 3, 4].map((i) => (
				<span key={i} className={`loop ${styles.glint}`} />
			))}
		</div>
	);
}

function Boat() {
	return (
		<svg data-boat className={styles.boat} viewBox="0 0 150 130">
			<path fill="#fff1d9" d="M70 8v78H18Z" />
			<path fill="#ffc13d" d="M80 20v66h44Z" />
			<path d="M75 4v92" stroke="#1b1626" strokeWidth="6" strokeLinecap="round" />
			<path fill="#1b1626" d="M6 94h138c-6 22-18 34-34 34H40C24 128 12 116 6 94Z" />
		</svg>
	);
}

function Gull({ className }: { className?: string }) {
	return (
		<span className={`loop ${styles.gull} ${className}`}>
			<svg className={`loop ${styles.glide}`} viewBox="0 0 64 48">
				<g className={`loop ${styles.wing}`}>
					<path fill="#cbdfe9" d="M30 27C31 14 40 6 54 3 47 11 43 18 42 27Z" />
					<path fill="#1b1626" d="M54 3c-6 1-10 3-14 6l6 5c2-4 5-8 8-11Z" />
				</g>
				<path fill="#ffc13d" d="m54 25 8 3-8 2Z" />
				<path
					fill="#fff"
					d="M5 24l13 2c7-3 17-4 25-1 4-3 12-1 13 3-1 3-5 4-8 4-8 5-24 4-32-3l-10 1 4-3Z"
				/>
				<circle cx="51" cy="26.5" r="1.3" fill="#1b1626" />
				<g className={`loop ${styles.wing}`}>
					<path fill="#fff" d="M22 28C20 15 13 7 1 4c17-2 31 7 37 24Z" />
					<path fill="#1b1626" d="M1 4c7-1 13 0 18 3l-6 5C10 8 6 6 1 4Z" />
				</g>
			</svg>
		</span>
	);
}
