import { seeded } from '@/lib/random.ts';
import styles from './Crowd.module.css';

const BODY = 'M3 260V76C3 59 14 53 23 50V40H37V50C46 53 57 59 57 76V260Z';
const HEAD = 'M17.5 27a12.5 14.5 0 1 1 25 0a12.5 14.5 0 1 1-25 0Z';
const RIGHT_ARM = 'M51 68 62 42 56 14';
const LEFT_ARM = 'M9 68-2 42 4 14';

/** Who comes tonight: seen from behind, against the light. */
const PEOPLE = [
	{ hair: '', arms: '' },
	{ hair: 'M16 27C16 7 44 7 44 27L47 52C40 57 20 57 13 52Z', arms: '' },
	{ hair: 'M24 11a6.5 6.5 0 1 1 12 0Z', arms: RIGHT_ARM },
	{ hair: 'M16.5 25a13.5 14 0 0 1 27 0l9 1v3.500H16.500Z', arms: LEFT_ARM + RIGHT_ARM },
	{ hair: 'M16 27C16 7 44 7 44 27L46 46C40 50 20 50 14 46Z', arms: RIGHT_ARM, phone: true }
];

const random = seeded(17);
const line = (length: number, order: number[]) =>
	Array.from({ length }, (_, i) => ({
		who: order[i % order.length]!,
		style: {
			marginTop: `${(random() * 26).toFixed(0)}px`,
			// Almost on the beat: nobody dances exactly like the one beside.
			animationDelay: `-${(random() * 0.16).toFixed(2)}s`
		}
	}));

// The phones stay on the right: their screens would shine through the words of the room.
const front = line(11, [0, 3, 1, 0, 2, 0, 1, 3, 0, 4, 0]);
const back = [line(9, [2, 0, 3, 1, 0, 2, 1, 0, 4]), line(9, [0, 1, 3, 0, 1, 2, 0, 3, 0])];

/** The same shape twice: the light behind draws the edge of whoever stands before it. */
function Fan({ who }: { who: number }) {
	return (
		<svg viewBox="0 0 60 90" className={styles.fan}>
			<use href={`#fan-${who}`} y="-2.2" className={styles.edge} />
			<use href={`#fan-${who}`} />
		</svg>
	);
}

export function Crowd() {
	return (
		<div className={styles.crowd} aria-hidden="true">
			<svg width="0" height="0" className={styles.shapes}>
				{PEOPLE.map(({ hair, arms, phone }, i) => (
					<g key={i} id={`fan-${i}`}>
						<path d={BODY + HEAD + hair} fill="currentColor" />
						<path
							d={arms}
							fill="none"
							stroke="currentColor"
							strokeWidth="9.5"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
						{phone && (
							<g transform="rotate(-8 56 6)">
								<rect x="46" y="-9" width="19" height="29" rx="3.5" fill="currentColor" />
								<rect x="48.5" y="-6.5" width="14" height="24" rx="1.5" fill="#d9ecff" />
							</g>
						)}
					</g>
				))}
			</svg>
			{back.map((row, i) => (
				<div key={i} className={`loop ${styles.row} ${styles.back}`}>
					{row.map(({ who, style: { marginTop } }, k) => (
						<span key={k} style={{ marginTop }}>
							<Fan who={who} />
						</span>
					))}
				</div>
			))}
			<div className={styles.row}>
				{front.map(({ who, style }, i) => (
					<span key={i} className={`loop ${styles.jump}`} style={style}>
						<Fan who={who} />
					</span>
				))}
			</div>
		</div>
	);
}
