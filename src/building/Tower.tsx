import Image from 'next/image';
import type { CSSProperties, ReactNode } from 'react';
import type { FloorId, Site } from '@content/schema.ts';
import { CatFace } from '@/ui/CatFace.tsx';
import { Stops } from './Stops.tsx';
import styles from './Tower.module.css';

/**
 * Every sign is made of what its floor is made of, so none of them needs an icon: this is the part of
 * each one that moves. `tone` paints the ring around its number.
 */
const SIGNS: Record<FloorId, { tone: string; life: ReactNode }> = {
	// The terminal of the desk, and who sleeps on it.
	f4: {
		tone: 'var(--lime)',
		life: (
			<svg className={`loop ${styles.cat}`} viewBox="0 0 36 20" aria-hidden="true">
				<CatFace />
			</svg>
		)
	},
	// Light bulbs that chase each other.
	f3: { tone: 'var(--pink)', life: <i className={`loop ${styles.bulbs}`} /> },
	// A message, and somebody writing the next one.
	f2: {
		tone: 'var(--mustard)',
		life: (
			<svg className={styles.typing} viewBox="0 0 44 30" aria-hidden="true">
				<path
					d="M10 1h24a9 9 0 0 1 9 9v4a9 9 0 0 1-9 9H18l-7 6v-6h-1a9 9 0 0 1-9-9v-4a9 9 0 0 1 9-9Z"
					fill="var(--lime)"
				/>
				{[13, 22, 31].map((x) => (
					<circle
						key={x}
						cx={x}
						cy="12"
						r="3.2"
						fill="var(--ink)"
						className={`loop ${styles.dot}`}
					/>
				))}
			</svg>
		)
	},
	// The window of the vending machine.
	f1: {
		tone: 'var(--coral)',
		life: (
			<svg className={styles.cans} viewBox="0 0 44 30" aria-hidden="true">
				<rect width="44" height="30" rx="5" fill="var(--ink)" />
				{['var(--lime)', 'var(--mustard)', 'var(--cream)'].map((paint, i) => (
					<g key={paint} className={`loop ${styles.can}`}>
						<rect x={5 + i * 12} y="8" width="10" height="17" rx="2.5" fill={paint} />
						<path d={`M${7 + i * 12} 8h6`} stroke="#9a90b5" strokeWidth="2.5" />
						<path
							d={`M${5 + i * 12} 15.5h10`}
							stroke="var(--ink)"
							strokeOpacity=".55"
							strokeWidth="4"
						/>
					</g>
				))}
			</svg>
		)
	},
	b1: { tone: '#ff6ec7', life: <i className={styles.tube} /> },
	// The name of the stop, on the green line, and the next train.
	b2: {
		tone: '#2fb5a3',
		life: (
			<i className={styles.line}>
				<i className={styles.track}>
					<i className={`loop ${styles.train}`} />
				</i>
			</i>
		)
	}
};

/** The antenna: steel from the roof to the red light at the tip, which flashes every so often. */
export function Mast() {
	return (
		<div className={styles.mast} aria-hidden="true">
			<svg className={styles.tip} viewBox="0 0 120 170">
				<g className={styles.steel}>
					<path d="M34 170 55 62h10l21 108M38 150l44-22M82 150 41 128M43 128l35-18M77 128 46 110M48 110l25-16M72 110 50 94M52 94l16-14M68 94 54 80M34 170l52-20M86 170 38 150" />
					<path d="M60 62V12M40 44h40M46 32h28M51 21h18" />
				</g>
				<g transform="translate(88 98) rotate(-28)">
					<path className={styles.steel} d="M-16 8h8M0 0h13" />
					<path d="M2-19A19 19 0 0 0 2 19Z" fill="var(--cream)" />
					<circle cx="14" r="3" fill="var(--coral)" />
				</g>
				<circle cx="60" cy="9" r="5" fill="var(--coral)" />
			</svg>
			<svg className={styles.shaft}>
				<pattern id="lattice" width="52" height="52" patternUnits="userSpaceOnUse">
					<path className={styles.steel} d="M2 0v52M50 0v52M2 0l48 52M50 0 2 52M2 0h48" />
				</pattern>
				<rect width="100%" height="100%" fill="url(#lattice)" />
			</svg>
			<span className={`loop ${styles.wave}`} />
			<span className={`loop ${styles.wave}`} />
			<span className={`loop ${styles.beacon}`} />
		</div>
	);
}

/** Who lives here and what is on each floor: a circle per floor, and its sign folded behind it. */
export function Tower({ site }: { site: Site }) {
	return (
		<nav aria-label="Floor guide" className={styles.tower}>
			<Stops className={styles.stops}>
				<li style={{ '--tone': 'var(--cream)', '--up': 6 } as CSSProperties}>
					<button
						type="button"
						aria-expanded="false"
						data-stop-sign
						className={`${styles.stop} ${styles.me}`}
					>
						<Image
							src={site.portrait.src}
							alt={site.portrait.alt}
							width={76}
							height={76}
							loading="eager"
							className={styles.portrait}
						/>
						<span className={styles.drawer}>
							<span className={`${styles.sign} ${styles.hello}`}>
								<span className={styles.name}>{site.hello}</span>{' '}
								<span className={styles.role}>
									{site.role} in {site.location}
								</span>
							</span>
						</span>
					</button>
				</li>
				{site.floors.map(({ id, sign, name, jp }, i) => {
					const { tone, life } = SIGNS[id];
					const [title, inside] = name.split(': ');
					return (
						<li key={id} style={{ '--tone': tone, '--up': 5 - i } as CSSProperties}>
							<a href={`#${id}`} data-stop-sign className={styles.stop}>
								<span className={styles.level}>{sign}</span>
								<span className={styles.drawer}>
									<span className={`${styles.sign} ${styles[id]}`}>
										{life}
										<span className={styles.name}>{title}</span>
										{inside && <span className={styles.inside}>{inside}</span>}
										<span lang="ja" className={styles.jp}>
											{jp}
										</span>
									</span>
								</span>
							</a>
						</li>
					);
				})}
			</Stops>
		</nav>
	);
}
