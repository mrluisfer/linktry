import type { CSSProperties } from 'react';
import { SceneHost } from '@/motion/SceneHost.tsx';
import concrete from './Concrete.module.css';
import { Eave } from './Eave.tsx';
import { archPath, mouth, petals, type Mouth } from './exit.ts';
import styles from './Exit.module.css';
import { Lantern, LanternPaint } from './Lantern.tsx';
import { Tunnel } from './Tunnel.tsx';

/** Where the sign of Footer.module.css ends is where the inner arches may begin. */
const WIDE = mouth({
	width: 1240,
	height: 540,
	half: 350,
	top: 97,
	sign: 206,
	deep: 0.35,
	hang: 250,
	board: [362, 117]
});
const NARROW = mouth({
	width: 780,
	height: 592,
	half: 156,
	top: 90,
	sign: 240,
	deep: 0.42,
	hang: 118,
	board: [183, 106]
});

/** More than the wall ever grows over the drawing, in the tallest window. */
const TALLEST = 3000;

const PETALS = petals();

/** Where each lantern is, from the middle, and where its cord ends. */
const beside = ({ arches: [front] }: Mouth) => front!.half + front!.thick + 84;
const CORD = 92;

/**
 * The way out of the station: a wall that comes down to the lawn, under an eave of tiles, and the stairs that
 * bring the visitor from the platform to the garden. All of it stands behind the sunflowers.
 *
 * It has three lights, and everything in it answers to them: that of the platform (Tunnel.tsx), that of the
 * lanterns and the sign, and that of the sky, which is the one of the rest of the building.
 */
export function Exit() {
	return (
		<SceneHost scene="wind" data-exit className={styles.exit} aria-hidden="true">
			<div className={`${concrete.wall} ${styles.facade}`} />
			<div className={styles.inside}>
				<Front of={WIDE} id="wide" />
				<Front of={NARROW} id="narrow" />
				<Hanging side={-1} />
				<Hanging side={1} />
			</div>
			<div className={styles.eave}>
				<Eave grand />
			</div>
		</SceneHost>
	);
}

/** The emblem of the stop, as every station of Japan has one: here, what grows at its door. */
export function Crest({ className }: { className?: string }) {
	return (
		<svg viewBox="-50 -50 100 100" className={className} aria-hidden="true">
			<path d={PETALS} />
			<circle r="17" />
			<circle r="12.5" className={styles.seeds} strokeWidth="2.6" strokeDasharray="2.6 2.63" />
			<circle r="6.5" className={styles.seeds} strokeWidth="2.4" strokeDasharray="2.4 2.7" />
		</svg>
	);
}

/**
 * A lantern of the exit. In the wind of the garden the cord swings from the eave, and the lantern from the end of it,
 * to the side where the sunflowers lean; what it keeps from the wall goes with it.
 */
function Hanging({ side }: { side: 1 | -1 }) {
	const place = {
		'--wide-x': `${side * beside(WIDE)}px`,
		'--wide-y': `${WIDE.height - CORD}px`,
		'--narrow-x': `${side * beside(NARROW)}px`,
		'--narrow-y': `${NARROW.height - CORD}px`
	} as CSSProperties;
	return (
		<div data-joint="-4 0.005" className={`${styles.lantern} ${styles.cord}`} style={place}>
			<div className={`${styles.shade} ${styles.far}`} />
			<div data-joint="-7 0.009" className={styles.paper}>
				<svg viewBox="-45 90 90 132">
					{side < 0 && <LanternPaint id="exit" />}
					<Lantern id="exit">
						<g className={styles.crest} transform="translate(0 141) scale(.48)">
							<path d={PETALS} />
							<circle r="17" />
							<circle r="11" className={styles.seeds} strokeWidth="3" strokeDasharray="3 2.76" />
						</g>
					</Lantern>
				</svg>
			</div>
		</div>
	);
}

function Front({ of, id }: { of: Mouth; id: 'wide' | 'narrow' }) {
	const { width, height, hang, arches, board } = of;
	const front = arches[0]!;
	const lanterns = [-beside(of), beside(of)];
	const ring = `${archPath(front, front.thick)}${archPath(front)}`;
	return (
		<svg
			className={`${styles.front} ${styles[id]}`}
			width={width}
			height={height}
			viewBox={`${-width / 2} 0 ${width} ${height}`}
		>
			<defs>
				<filter id={`${id}-cast`} x="-20%" y="-40%" width="140%" height="180%">
					<feGaussianBlur stdDeviation="9" />
				</filter>
				<radialGradient id={`${id}-pool`}>
					<stop stopColor="#ffdf9f" stopOpacity=".95" />
					<stop offset=".22" stopColor="#ffb45e" stopOpacity=".5" />
					<stop offset=".52" stopColor="#ff7d45" stopOpacity=".17" />
					<stop offset="1" stopColor="#ff5a4a" stopOpacity="0" />
				</radialGradient>
				<linearGradient id={`${id}-side`}>
					<stop stopColor="#fff" stopOpacity=".75" />
					<stop offset=".5" stopColor="#fff" stopOpacity="0" />
				</linearGradient>
			</defs>

			{/* The arch of the facade stands out of the wall: it has a shadow, and a groove along it. */}
			<path
				d={archPath(front, front.thick)}
				filter={`url(#${id}-cast)`}
				className={`${styles.cast} ${styles.near}`}
			/>
			<path d={ring} fillRule="evenodd" className={styles.stone} />
			<path d={ring} fillRule="evenodd" fill={`url(#${id}-side)`} className={styles.fromLeft} />
			<g transform="scale(-1 1)">
				<path d={ring} fillRule="evenodd" fill={`url(#${id}-side)`} className={styles.fromRight} />
			</g>
			<path d={archPath(front, front.thick - 1)} className={styles.ridge} />
			<path d={archPath(front, front.thick - 8)} className={styles.groove} />
			<path d={archPath(front, front.thick - 10)} className={styles.ridge} />

			{/* What the sign keeps from the wall, and what the lanterns give it at night. */}
			<path
				d={`M${-board.half} ${board.top}H${board.half}V${board.foot}H${-board.half}Z`}
				filter={`url(#${id}-cast)`}
				className={`${styles.cast} ${styles.far}`}
			/>
			{lanterns.map((x) => (
				<g key={x} className={styles.lantern}>
					<ellipse
						cx={x}
						cy="150"
						rx="172"
						ry="190"
						fill={`url(#${id}-pool)`}
						className={styles.night}
					/>
				</g>
			))}

			<Tunnel of={of} id={id} />
			<ellipse
				cy={board.foot - 20}
				rx={board.half * 1.2}
				ry="105"
				fill={`url(#${id}-pool)`}
				opacity=".55"
				className={styles.glow}
			/>

			{/* What the sign hangs from: the eave covers where it begins, however tall the wall is. */}
			<path
				d={`M${-hang} ${-TALLEST}V130M${hang} ${-TALLEST}V130`}
				stroke="#17131f"
				strokeWidth="7"
			/>
			<path
				d={`M${-hang - 2} ${-TALLEST}V130M${hang - 2} ${-TALLEST}V130`}
				stroke="#6a6280"
				strokeWidth="1.5"
			/>
		</svg>
	);
}
