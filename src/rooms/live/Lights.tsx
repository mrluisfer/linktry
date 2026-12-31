import type { CSSProperties } from 'react';
import { seeded } from '@/lib/random.ts';
import styles from './Lights.module.css';

/** The color of a light, and the one in its middle, where it is almost white. */
const PINK = { '--light': '255 46 147', '--core': '255 161 206' };
const BLUE = { '--light': '25 211 255', '--core': '152 235 255' };
const PURPLE = { '--light': '138 77 255', '--core': '202 175 255' };
const AMBER = { '--light': '255 179 71', '--core': '255 221 172' };

/** Where each lamp hangs, the three places it looks at (degrees) and its two colors. */
const LAMPS = [
	{ x: 11, looks: [-30, 8, -14], one: PINK, two: BLUE },
	{ x: 30.5, looks: [16, -20, -4], one: PURPLE, two: PINK },
	{ x: 50, looks: [-9, 0, 9], one: AMBER, two: PURPLE },
	{ x: 69.5, looks: [-16, 20, 4], one: PURPLE, two: PINK },
	{ x: 89, looks: [30, -8, 14], one: PINK, two: BLUE }
];

const random = seeded(29);
const COLUMNS = Array.from({ length: 12 }, (_, i) => ({
	/** Quieter towards the sides. */
	'--low': Math.round(9 - Math.sin(((i + 0.5) / 12) * Math.PI) * 6 + random() * 2),
	animationDelay: `-${(random() * 4).toFixed(2)}s`
}));

const LASERS = [8, 19, 30, 41, 52, 63];

/** The braces of the bar that holds the lamps. */
const BRACES = `M0 21${Array.from({ length: 60 }, (_, i) => `L${(i + 1) * 20} ${i % 2 ? 21 : 3}`).join('')}`;

function Speakers() {
	return (
		<span className={styles.speakers}>
			<span className={styles.horn} />
			<span className={styles.box}>
				<span className={`loop ${styles.woofer}`} />
			</span>
			<span className={styles.box}>
				<span className={`loop ${styles.woofer}`} />
			</span>
		</span>
	);
}

/** Everything behind the record. It all moves at 120 beats per minute, so it moves together. */
export function Lights() {
	return (
		<div className={styles.lights} aria-hidden="true">
			<span className={styles.glow} />
			<span className={`loop ${styles.glow} ${styles.cold}`} />
			<div className={styles.screen}>
				{COLUMNS.map((style, i) => (
					<span key={i} className={styles.column}>
						<span className={`loop ${styles.level}`} style={style as CSSProperties} />
					</span>
				))}
			</div>
			{LAMPS.map(({ x, looks: [a, b, c], one, two }) => (
				<span
					key={x}
					className={`loop ${styles.lamp}`}
					style={
						{ left: `${x}%`, '--a': `${a}deg`, '--b': `${b}deg`, '--c': `${c}deg` } as CSSProperties
					}
				>
					<span className={`loop ${styles.beam}`} style={one as CSSProperties} />
					<span className={`loop ${styles.beam} ${styles.second}`} style={two as CSSProperties} />
					<span className={styles.can} />
				</span>
			))}
			<svg className={styles.truss} viewBox="0 0 1200 24" preserveAspectRatio="xMidYMin slice">
				<path d={BRACES} fill="none" stroke="#3b2d58" strokeWidth="2.5" />
				<path d="M0 3h1200M0 21h1200" stroke="#5a4683" strokeWidth="4" />
			</svg>
			<Speakers />
			<Speakers />
			{['left', 'right'].map((side) => (
				<span key={side} className={`${styles.laser} ${styles[side]}`}>
					<span className={`loop ${styles.fan}`}>
						{LASERS.map((angle) => (
							<i key={angle} style={{ rotate: `-${angle}deg` }} />
						))}
					</span>
				</span>
			))}
			<span className={`loop ${styles.fog}`} />
		</div>
	);
}
