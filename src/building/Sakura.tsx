import type { CSSProperties } from 'react';
import {
	blossom,
	bunches,
	left,
	right,
	slimLeft,
	slimRight,
	type Limb,
	type Stamp
} from './sakura.ts';
import styles from './Sakura.module.css';

const PETALS = blossom();
const BUNCHES = bunches();
const TONES = ['deep', 'mid', 'pale'] as const;
const BOUGHS = { left: left(), right: right(), slimLeft: slimLeft(), slimRight: slimRight() };

const percent = (part: number, whole: number) => `${((part / whole) * 100).toFixed(2)}%`;

const place = ({ x, y, size, turn }: Omit<Stamp, 'design'>) =>
	`translate(${x} ${y})rotate(${turn})scale(${size})`;

/** What every branch is stamped with. It goes once in the page, before the first of them. */
export function SakuraPaint() {
	return (
		<svg className={styles.paint} aria-hidden="true">
			<defs>
				{/* A petal is thin: the light goes through it, and its color gathers in the middle. */}
				<radialGradient id="sakura-heart" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="10">
					<stop stopColor="#c8245a" stopOpacity=".72" />
					<stop offset=".3" stopColor="#dd4a7d" stopOpacity=".34" />
					<stop offset=".72" stopColor="#f08cae" stopOpacity="0" />
				</radialGradient>
				{TONES.map((tone) => (
					<g key={tone} id={`sakura-${tone}`}>
						<path d={PETALS} className={styles[tone]} />
						<path d={PETALS} fill="url(#sakura-heart)" />
						<path
							d="M0 0V-5.4M0 0 5.1-1.7M0 0 3.2 4.4M0 0-3.2 4.4M0 0-5.1-1.7"
							className={styles.threads}
						/>
						<path
							d="M0-5.4h.1M5.1-1.7h.1M3.2 4.4h.1M-3.2 4.4h.1M-5.1-1.7h.1"
							className={styles.pollen}
						/>
					</g>
				))}
				{BUNCHES.map((blossoms, i) => (
					<g key={i} id={`sakura-bunch-${i}`}>
						<path
							d={blossoms.map(({ x, y }) => `M0 0Q${x * 0.3} ${y * 0.8} ${x} ${y}`).join('')}
							className={styles.stalk}
						/>
						{blossoms.map((one) => (
							<use
								key={`${one.x} ${one.y}`}
								href={`#sakura-${TONES[one.tone]}`}
								transform={`${place(one)}scale(1 ${one.open})`}
							/>
						))}
					</g>
				))}
				<g id="sakura-bunch-bud">
					<path d="M0 8V0" className={styles.stalk} />
					<path d="M0-9C-4.5-6.5-4.5 0 0 2 4.5 0 4.5-6.5 0-9Z" className={styles.bud} />
					<path d="M0-9C-3-6.5-3-1-.8 1" className={styles.shine} />
					<path d="M-2.8-.5Q0 4 2.8-.5Q0 1.5-2.8-.5Z" className={styles.cup} />
				</g>
			</defs>
		</svg>
	);
}

/** Around where a piece turns, and where it is inside of the one that holds it. */
function hold({ from, box }: Limb, inside: Limb['box']): CSSProperties {
	const [x, y, width, height] = box;
	return {
		left: percent(x - inside[0], inside[2]),
		top: percent(y - inside[1], inside[3]),
		width: percent(width, inside[2]),
		transformOrigin: `${percent(from[0] - x, width)} ${percent(from[1] - y, height)}`
	};
}

const stamps = (all: Stamp[]) =>
	all.map((one, i) => <use key={i} href={`#sakura-bunch-${one.design}`} transform={place(one)} />);

/** A piece of wood with its blossoms. What it holds goes behind it, so its own bark covers where they meet. */
function Piece({ of, inside }: { of: Limb; inside: Limb['box'] }) {
	const { body, dark, lit, marks } = of.wood;
	return (
		<div
			data-joint={`${of.reach} ${of.spring}`}
			className={styles.limb}
			style={{ ...hold(of, inside), '--warm': of.warm } as CSSProperties}
		>
			{of.limbs.map((one) => (
				<Piece key={one.from.join()} of={one} inside={of.box} />
			))}
			<svg viewBox={of.box.join(' ')}>
				{stamps(of.behind)}
				<path d={body} className={styles.bark} />
				{dark && <path d={dark} className={styles.barkDark} />}
				<path d={lit} className={styles.barkLit} />
				{marks && <path d={marks} className={styles.marks} />}
				{stamps(of.front)}
			</svg>
		</div>
	);
}

/** A branch. Each piece of it turns where it is born, and takes with it all that grows on it. */
export function Bough({ of, className }: { of: keyof typeof BOUGHS; className?: string }) {
	const { wide, tall, limb } = BOUGHS[of];
	return (
		<div
			data-bough={of}
			className={`${styles.bough} ${className}`}
			style={{ aspectRatio: `${wide} / ${tall}` }}
			aria-hidden="true"
		>
			<Piece of={limb} inside={[0, 0, wide, tall]} />
		</div>
	);
}
