import { SceneHost } from '@/motion/SceneHost.tsx';
import styles from './Zuiun.module.css';
import { BASE, CURLS, RADIUS, RIBBONS, SPIRAL, ribbon } from './zuiun.ts';

/** Each shape once. The drawings below only say where each one goes and how large it is. */
function Shapes() {
	return (
		<defs>
			<g id="zuiun-curl">
				<circle r={RADIUS} className={styles.edge} />
				<circle r={RADIUS * 0.89} cy={RADIUS * 0.04} className={styles.pale} />
				<circle r={RADIUS * 0.72} cy={RADIUS * 0.12} className={styles.warm} />
				<circle r={RADIUS * 0.5} cy={RADIUS * 0.2} className={styles.deep} />
			</g>
			<path id="zuiun-spiral" d={SPIRAL} className={styles.spiral} />
			{RIBBONS.map((shape, i) => (
				<g key={i} id={`zuiun-ribbon-${i}`}>
					<path d={ribbon(shape)} className={styles.rim} />
					<path d={ribbon(shape, 0.36)} className={styles.pale} />
					<path d={ribbon(shape, 0.7)} className={styles.warm} />
				</g>
			))}
			<g id="zuiun-base">
				<path d={BASE} className={styles.rim} />
				<path d={BASE} transform="translate(.7 3) scale(.96 .84)" className={styles.warm} />
			</g>
		</defs>
	);
}

/** The whole cloud, from the back to the front. The scene moves each `g` around its own place. */
function Drawing({ name }: { name: 'lit' | 'dark' }) {
	return (
		<svg {...{ [`data-${name}`]: '' }} className={styles[name]} viewBox="-92 -76 200 140">
			{name === 'lit' && <Shapes />}
			{RIBBONS.map(({ x, y }, i) => (
				<g key={i} transform={`translate(${x} ${y})`}>
					<use data-ribbon href={`#zuiun-ribbon-${i}`} />
				</g>
			))}
			<use href="#zuiun-base" />
			{CURLS.map(({ x, y, r, turn, from }, i) => (
				<g key={i} transform={`translate(${x} ${y}) scale(${r / RADIUS})`}>
					<g data-curl>
						<use href="#zuiun-curl" />
						<g transform={`rotate(${from}) scale(1 ${turn})`}>
							<use data-spiral href="#zuiun-spiral" />
						</g>
					</g>
				</g>
			))}
		</svg>
	);
}

/**
 * An easter egg: now and then, day or night, a zuiun goes by, the lucky cloud of old Japanese paintings. Its
 * colors go in bands from pale to deep, as those were painted. In front of the sun or the moon it turns into
 * cut paper: dark, with the light coming through its spirals. It is behind every building for the same
 * reason as the ship.
 */
export function Zuiun() {
	return (
		<SceneHost scene="zuiun" className={styles.air}>
			<div data-trip hidden className={styles.trip}>
				<div data-glow className={styles.glow} />
				<div data-zuiun className={styles.zuiun}>
					<Drawing name="lit" />
					<Drawing name="dark" />
				</div>
			</div>
		</SceneHost>
	);
}
