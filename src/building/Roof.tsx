import type { CSSProperties } from 'react';
import type { Site } from '@content/schema.ts';
import { seeded } from '@/lib/random.ts';
import { SceneHost } from '@/motion/SceneHost.tsx';
import { Guide } from './Guide.tsx';
import styles from './Roof.module.css';

/** Color, letter color and shape of the boards the name is painted on. */
const BOARDS = [
	['var(--coral)', 'var(--ink)', ''],
	['var(--mustard)', 'var(--ink)', styles.round],
	['var(--grape)', 'var(--cream)', styles.dome],
	['var(--lime)', 'var(--ink)', ''],
	['var(--cream)', 'var(--ink)', styles.leaf],
	['var(--pink)', 'var(--ink)', styles.round],
	['var(--teal)', 'var(--cream)', '']
] as const;

const random = seeded(11);
const STARS = Array.from({ length: 46 }, () => ({
	left: `${(random() * 100).toFixed(1)}%`,
	top: `${(random() * 60).toFixed(1)}%`,
	animationDelay: `-${(random() * 3).toFixed(1)}s`
}));

const CLOUDS = [
	{ top: '24%', width: 150, animationDuration: '60s', animationDelay: '-8s' },
	{ top: '36%', width: 110, animationDuration: '84s', animationDelay: '-50s' },
	{ top: '11%', width: 190, animationDuration: '74s', animationDelay: '-34s' }
];

function Word({ word, shift, first }: { word: string; shift: number; first: number }) {
	return [...word].map((letter, i) => {
		const [background, color, shape] = BOARDS[(i * 3 + shift) % BOARDS.length]!;
		const order = first + i;
		const style = {
			background,
			color,
			'--order': order,
			'--spin': `${((order * 97) % 240) - 120}deg`
		} as CSSProperties;
		return (
			<span key={i} data-letter className={`${styles.letter} ${shape}`} style={style}>
				{letter}
			</span>
		);
	});
}

function Sky() {
	return (
		<div aria-hidden="true">
			<div className={styles.stars}>
				{STARS.map((style, i) => (
					<span key={i} className="loop" style={style} />
				))}
			</div>
			<div className={styles.orb} />
			{CLOUDS.map((style) => (
				<span key={style.top} className={`loop ${styles.cloud}`} style={style} />
			))}
			<svg data-plane className={`loop ${styles.plane}`} viewBox="0 0 380 70">
				<path d="M250 34H196" stroke="#1b1626" strokeWidth="2" />
				<rect x="2" y="14" width="194" height="40" rx="8" fill="#fff1d9" />
				<text x="99" y="41" textAnchor="middle" fontSize="19" fill="#1b1626">
					ようこそ welcome
				</text>
				<path
					fill="#ff5c39"
					d="M250 30 240 8h14l16 18h62c22 0 36 8 36 15s-14 13-36 13h-54c-16 0-28-10-28-24Z"
				/>
				<path fill="#1b1626" d="M296 40h38l-34 24h-18Z" />
				<g fill="#fff">
					<circle cx="292" cy="34" r="4" />
					<circle cx="308" cy="34" r="4" />
					<circle cx="324" cy="34" r="4" />
				</g>
			</svg>
			<svg className={styles.town} viewBox="0 0 1400 380" preserveAspectRatio="xMidYMax slice">
				<path
					fill="var(--far)"
					d="M0 380V190h90v-60h110v90h70V90h36V40h10v50h44v140h90v-80h130v60h80V110l60-50 60 50v90h90v-70h120v100h70V80h100v150h80v-70h100v220Z"
				/>
				<path
					fill="var(--near)"
					d="M0 380V270h150v-40h90v60h140v-70h70v90h180v-50h120v40h150v-90h110v70h130v-40h100v60h160v110Z"
				/>
			</svg>
		</div>
	);
}

/** The first screen: Luis's name as a rooftop sign, over the city. */
export function Roof({ site }: { site: Site }) {
	const [first = '', ...rest] = site.name.toUpperCase().split(' ');
	return (
		<SceneHost as="header" scene="sign" id="rf" data-stop="rf" className={styles.roof}>
			<Sky />
			<div className={styles.sign}>
				<div>
					<h1 className={styles.boards}>
						<span className="sr-only">{site.name}</span>
						<span className={styles.row} aria-hidden="true">
							<Word word={first} shift={0} first={0} />
							<span lang="ja" className={`loop ${styles.neon}`}>
								ルイス
							</span>
						</span>
						<span className={styles.row} aria-hidden="true">
							<Word word={rest.join(' ')} shift={4} first={first.length} />
						</span>
					</h1>
					<div className={styles.truss} aria-hidden="true" />
				</div>
				<Guide site={site} />
			</div>
		</SceneHost>
	);
}
