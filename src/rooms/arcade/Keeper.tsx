import styles from './Keeper.module.css';

const INK = '#1b1626';
const CREAM = '#fff1d9';
const SKIN = '#ffd3a8';

/** A sleeve with its glove. It turns around the shoulder. */
function Arm({ d, glove: [x, y] }: { d: string; glove: [number, number] }) {
	return (
		<>
			<path d={d} stroke={INK} strokeWidth="14" />
			<path d={d} stroke="var(--mustard)" strokeWidth="8" />
			<circle cx={x} cy={y} r="8.5" fill={CREAM} stroke={INK} strokeWidth="3" />
			<path d={`M${x - 3} ${y - 4}v4M${x + 2} ${y - 4}v4`} stroke={INK} strokeWidth="2" />
		</>
	);
}

function Leg({ d, boot: [x, y] }: { d: string; boot: [number, number] }) {
	return (
		<>
			<path d={d} stroke={INK} strokeWidth="13" />
			<path d={d} stroke={SKIN} strokeWidth="7" />
			<path d={`M${x - 9} ${y + 4}q0-8 8-8h6v8z`} fill={INK} stroke={INK} strokeWidth="3" />
		</>
	);
}

/** El portero: a masked wrestler in goal. `la-reta.scene.ts` moves his parts and changes his mood. */
export function Keeper() {
	return (
		<svg
			data-keeper
			data-mood="ready"
			viewBox="0 0 80 100"
			fill="none"
			strokeLinecap="round"
			strokeLinejoin="round"
			className={styles.keeper}
		>
			<ellipse cx="43" cy="97" rx="24" ry="5" fill={INK} opacity=".25" />
			<g data-pose>
				<g data-leg>
					<Leg d="M51 72l4 18" boot={[56, 93]} />
				</g>
				<g data-leg>
					<Leg d="M38 72l-4 18" boot={[34, 93]} />
				</g>
				<path d="M30 62h29l3 16H48l-3-5-4 5H27z" fill={INK} stroke={INK} strokeWidth="3" />
				<g data-arm>
					<Arm d="M57 46l11 8" glove={[70, 56]} />
				</g>
				<path d="M30 43q14-5 29 0l1 22H29z" fill="var(--mustard)" stroke={INK} strokeWidth="3" />
				<path d="M42 51l4-3v12" stroke={INK} strokeWidth="3.5" />
				<g data-arm>
					<Arm d="M32 46l-13 6" glove={[15, 54]} />
				</g>
				<g data-head>
					<g className={`loop ${styles.laces}`} strokeWidth="4.5">
						<path d="M61 24l12-6M61 26l12 5" stroke={INK} strokeWidth="9" />
						<path d="M61 24l12-6M61 26l12 5" stroke="var(--coral)" />
					</g>
					<path
						d="M24 20a19 18 0 0 1 38 0v5a19 17 0 0 1-38 0z"
						fill="var(--coral)"
						stroke={INK}
						strokeWidth="3"
					/>
					{/* The flames of the mask, around the eyes and up the forehead. */}
					<path
						d="M40 17l-3-12 5 5 5-6 0 13q9-6 11 2-1 9-10 8l-6-3-6 3q-9 1-10-7 3-9 14-3z"
						fill="var(--mustard)"
					/>
					<ellipse cx="34" cy="21" rx="6" ry="5.5" fill={CREAM} />
					<ellipse cx="49" cy="21" rx="6" ry="5.5" fill={CREAM} />
					<g className={styles.ready}>
						<g data-eyes fill={INK}>
							<circle cx="34" cy="21" r="3" />
							<circle cx="49" cy="21" r="3" />
						</g>
						<path d="M37 34h7" stroke={INK} strokeWidth="3" />
					</g>
					<g className={styles.happy} stroke={INK} strokeWidth="2.8">
						<path d="M30 22q4-5 8 0M45 22q4-5 8 0" />
						<path d="M34 31h13q-1 8-6.5 8t-6.5-8z" fill={CREAM} />
					</g>
					<g className={styles.sad} stroke={INK} strokeWidth="2.8">
						<path d="M31 18.5l6 5m0-5l-6 5M46 18.5l6 5m0-5l-6 5" />
						<path d="M35 36q5.5-6 11 0" />
					</g>
				</g>
			</g>
		</svg>
	);
}
