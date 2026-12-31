import type { ReactNode } from 'react';
import type { CanLabel } from '@content/schema.ts';

const INK = '#1b1626';
const DELA = 'var(--font-dela)';
const DOT = 'var(--font-dot)';

type Label = {
	/** The bare metal of the shoulders and the foot. */
	metal: string;
	art: ReactNode;
};

/** Straight lines on a can seen a little from above are not straight: they sag in the middle. */
const band = (from: number, to: number) => `M4 ${from}q44 13 88 0V${to}q-44 13-88 0Z`;

/** A flat dot for each pair: x every 8, one row in, one row out. */
const DOTS = Array.from({ length: 13 }, (_, row) =>
	Array.from({ length: 12 }, (_, i) => `M${i * 8 + (row % 2) * 4} ${34 + row * 8}h0`).join('')
).join('');

/**
 * What is printed on each can, in a window of 96 × 150. The label itself goes from 6 to 90 and from 34
 * to 128; whatever goes further is cut by the can.
 */
export const LABELS: Record<CanLabel, Label> = {
	/** Black ends, a block of sky and a cracked white below. */
	soda: {
		metal: '#1b1626',
		art: (
			<>
				<path d={band(26, 86)} fill="#35b8f2" />
				<path d="M4 34q12 4 24 6L10 60 4 62ZM92 50 74 70l4 16 14-4Z" fill="#1897d6" />
				<path d={band(82, 146)} fill="#fff6e4" />
				<path
					d="M16 95l8-3 5 4 9-2M62 94l8 5 14-5M20 129l8-4 9 3M56 131l10-4 7 2 12-6"
					fill="none"
					stroke="#a9ddf2"
					strokeWidth="3"
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
				<circle cx="69" cy="64" r="16" fill="#ff3b30" />
				<text
					lang="ja"
					x="50"
					y="119"
					textAnchor="middle"
					fontFamily={DELA}
					fontSize="22"
					fill="#e8281f"
					transform="rotate(4 50 112)"
				>
					ソーダ
				</text>
				<text x="69" y="69" textAnchor="middle" fontFamily={DELA} fontSize="14" fill="#fff6e4">
					JS
				</text>
				<text x="21" y="64" fontFamily={DELA} fontSize="9" fill="#fff6e4">
					SODA
				</text>
			</>
		)
	},
	/** A dark side with the big letters, and the fruit coming in from the other one. */
	peach: {
		metal: '#a9cfc4',
		art: (
			<>
				<path d="M0 20h96v130H0Z" fill="#d9ece2" />
				<path d="M0 20h37v130H0Z" fill="#2b8176" />
				<g lang="ja" textAnchor="middle" fontFamily={DELA} fontSize="21" fill="#0f2f2b">
					<text x="24" y="67">
						炭
					</text>
					<text x="24" y="90">
						酸
					</text>
					<text x="24" y="113">
						水
					</text>
				</g>
				<g transform="translate(5 9)">
					<path d="M62 76q-2-14 10-20 6 12-3 21Z" fill="#1f8a5a" stroke={INK} strokeWidth="2" />
					<path
						d="M66 80c10-10 34-7 34 17s-20 32-32 28c-14 5-29-5-29-21s16-29 27-24Z"
						fill="#ff9d1e"
						stroke="#f2382f"
						strokeWidth="3.5"
					/>
					<path
						d="M66 81c-5 12-1 23 9 27"
						fill="none"
						stroke="#f2382f"
						strokeWidth="3.5"
						strokeLinecap="round"
					/>
					<path
						d="m47 90 2 5 5 2-5 2-2 5-2-5-5-2 5-2ZM56 82l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"
						fill="#fff"
					/>
				</g>
				<text x="41" y="56" fontFamily={DELA} fontSize="11" fill={INK}>
					SEO
				</text>
				<text x="41" y="65" fontFamily={DELA} fontSize="7.5" fill="#2b3bff">
					PUNCH
				</text>
			</>
		)
	},
	/** A desktop from another time, with a plant and a question. */
	pixel: {
		metal: '#2c2358',
		art: (
			<>
				<path d="M0 20h96v130H0Z" fill="#c07bff" />
				<path d={DOTS} stroke="#7a3fd0" strokeWidth="1.8" strokeLinecap="round" />
				<path d="M62 20h34v130H62Z" fill="#1d1a4a" />
				<path
					d="M96 88C80 84 66 92 62 110c14 4 28 2 34-6ZM70 40c10 0 18 8 20 20-12 0-20-8-20-20ZM96 58c-10 2-16 10-16 20 8 0 14-4 16-10Z"
					fill="#2fd3c6"
				/>
				<path
					d="M66 108q12-10 30-14M72 43q8 8 16 15"
					fill="none"
					stroke="#1d1a4a"
					strokeWidth="2"
				/>
				<path d="M16 46h50v4h4v20h-4v4H40v4h-4v4h-4v4h-4V74H16v-4h-4V50h4Z" fill={INK} />
				<path d="M17 49h48v3h3v16h-3v3H37v4h-4v4h-2v-8H17v-3h-3V52h3Z" fill="#fff" />
				<text x="41" y="65" textAnchor="middle" fontFamily={DOT} fontSize="13" fill={INK}>
					LEVEL UP
				</text>
				<path d="M27 88h59v34H27Z" fill={INK} />
				<path d="M29 96h55v24H29Z" fill="#fff" />
				<path d="M29 90h55v5H29Z" fill="#8d4dff" />
				<text x="57" y="108" textAnchor="middle" fontFamily={DOT} fontSize="13" fill={INK}>
					RENEW?
				</text>
				<path d="M35 111h19v7H35ZM59 111h19v7H59Z" fill="#2fd3c6" stroke={INK} strokeWidth="1.5" />
				<circle cx="19" cy="113" r="11" fill="#fff" stroke={INK} strokeWidth="2.5" />
				<circle cx="21" cy="113" r="6" fill="#2fd3c6" />
				<circle cx="22" cy="113" r="3" fill={INK} />
			</>
		)
	},
	/** Paint that never finished falling. */
	drip: {
		metal: '#d5d9e6',
		art: (
			<>
				<path d="M0 20h96v130H0Z" fill="#ff5c39" />
				<path
					d="M0 20h96v30c0 5-7 5-7 0v-2c0-4-5-4-5 0v22c0 5-8 5-8 0V56c0-4-5-4-5 0v6c0 5-7 5-7 0v-8c0-4-5-4-5 0v26c0 5-8 5-8 0V58c0-4-5-4-5 0v5c0 5-7 5-7 0v-7c0-4-5-4-5 0v18c0 5-8 5-8 0V54c0-4-5-4-5 0v9c0 5-7 5-7 0v-9c0-4-5-4-5 0Z"
					fill="#ffc928"
				/>
				<g fill="#ffc928">
					<circle cx="80" cy="85" r="4" />
					<circle cx="29" cy="86" r="3.5" />
					<circle cx="55" cy="94" r="2.6" />
					<circle cx="14" cy="76" r="2.6" />
				</g>
				<text x="48" y="117" textAnchor="middle" fontFamily={DELA} fontSize="34" fill={INK}>
					$
				</text>
				<path
					d="M18 122q30 8 62-3-24 9-46 8-12 0-16-5Z"
					fill="#fff1d9"
					stroke="#fff1d9"
					strokeWidth="2.5"
					strokeLinejoin="round"
				/>
			</>
		)
	},
	/** A shirt with its number, and the ball that is already on its way. */
	striker: {
		metal: '#e8ecf2',
		art: (
			<>
				<path d="M0 20h96v130H0Z" fill="#1fb56e" />
				<path
					d="M4 20h13v130H4ZM30 20h13v130H30ZM56 20h13v130H56ZM82 20h13v130H82Z"
					fill="#128a51"
				/>
				<path d={band(38, 46)} fill="#fff1d9" />
				<text
					x="37"
					y="87"
					textAnchor="middle"
					fontFamily={DELA}
					fontSize="32"
					fill="#fff1d9"
					stroke={INK}
					strokeWidth="5"
					strokeLinejoin="round"
					paintOrder="stroke"
				>
					10
				</text>
				<path
					d="M12 108h16M8 118h22M16 98h10"
					stroke="#c6f135"
					strokeWidth="4"
					strokeLinecap="round"
				/>
				<circle cx="68" cy="107" r="25" fill="#fff" stroke={INK} strokeWidth="3.5" />
				<path
					d="m66 96 11 7-3 12-13 1-6-11ZM60 84l13-1-6 7ZM92 98l-8 6 6 9 4-6ZM45 99l5 6-4 9-4-6ZM56 129l5-6 12 0 4 6-10 4Z"
					fill={INK}
				/>
			</>
		)
	},
	/** Green on black: the drink of whoever does not touch the mouse. */
	terminal: {
		metal: '#57a143',
		art: (
			<>
				<path d="M0 20h96v130H0Z" fill="#111b26" />
				<path d="M60 20h36v130H76Z" fill="#17324a" />
				<path d="M70 20h26v130H86Z" fill="#57a143" />
				<path
					d="M14 48h16M14 58h30M22 68h18M22 78h28"
					stroke="#4f6b85"
					strokeWidth="4.5"
					strokeLinecap="round"
				/>
				<path d="M36 48h14M46 68h8" stroke="#ff9ad0" strokeWidth="4.5" strokeLinecap="round" />
				<path d="M50 58h6" stroke="#ffc13d" strokeWidth="4.5" strokeLinecap="round" />
				<text x="17" y="113" fontFamily={DOT} fontSize="30" fill="#c6f135">
					:wq
				</text>
				<path d="M64 91h12v23H64Z" fill="#c6f135" />
			</>
		)
	}
};
