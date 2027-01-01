import type { ReactNode } from 'react';
import styles from './Lantern.module.css';

/** The shape of its paper, for whoever adds a light of its own. */
export const PAPER = 'M-24 98C-42 112-42 170-24 184H24C42 170 42 112 24 98Z';
const RIBS = Array.from({ length: 8 }, (_, i) => 107 + i * 9.6);

/** What the lanterns of a drawing share. It goes once in each `<svg>` that has any. */
export function LanternPaint({ id }: { id: string }) {
	return (
		<defs>
			{/* By day it is a round thing; at night, a light with paper around it. */}
			<linearGradient id={`${id}-round`}>
				<stop stopColor="#6a3130" className={styles.left} />
				<stop offset=".4" stopColor="#6a3130" stopOpacity="0" />
				<stop offset=".6" stopColor="#6a3130" stopOpacity="0" />
				<stop offset="1" stopColor="#6a3130" className={styles.right} />
			</linearGradient>
			<radialGradient id={`${id}-cream`} cy=".56" r=".62">
				<stop stopColor="#fffbe6" />
				<stop offset=".3" stopColor="#ffe3a0" />
				<stop offset=".68" stopColor="#f9ac52" />
				<stop offset="1" stopColor="#c9582c" />
			</radialGradient>
			<radialGradient id={`${id}-red`} cy=".56" r=".62">
				<stop stopColor="#ffd08a" />
				<stop offset=".26" stopColor="#ff9a58" />
				<stop offset=".62" stopColor="#ea4f2f" />
				<stop offset="1" stopColor="#8f1c1f" />
			</radialGradient>
			<linearGradient id={`${id}-cap`}>
				<stop stopColor="#0f0b17" />
				<stop offset=".3" stopColor="#4a4160" />
				<stop offset=".55" stopColor="#1e1829" />
				<stop offset="1" stopColor="#0b0811" />
			</linearGradient>
			<clipPath id={`${id}-paper`}>
				<path d={PAPER} />
			</clipPath>
		</defs>
	);
}

/**
 * Paper over ribs of bamboo, lit from inside at night. It hangs from (0, 90), and its middle, where `children`
 * go, is at (0, 141). `id` is that of its LanternPaint.
 */
export function Lantern({
	id,
	red = false,
	children
}: {
	id: string;
	red?: boolean;
	children: ReactNode;
}) {
	return (
		<>
			<path d={PAPER} className={red ? styles.red : styles.cream} />
			<path d={PAPER} fill={`url(#${id}-round)`} className={styles.day} />
			<path d={PAPER} fill={`url(#${id}-${red ? 'red' : 'cream'})`} className={styles.night} />
			<g clipPath={`url(#${id}-paper)`} fill="none" strokeWidth="1.3">
				<path
					d={RIBS.map((y) => `M-45 ${y}Q0 ${y + 4} 45 ${y}`).join('')}
					stroke={red ? '#5a0f16' : '#8f4a25'}
					strokeOpacity=".5"
				/>
				<path
					d={RIBS.map((y) => `M-45 ${y + 1.5}Q0 ${y + 5.5} 45 ${y + 1.5}`).join('')}
					stroke={red ? '#ffb38a' : '#fffbe8'}
					strokeOpacity=".5"
				/>
				{/* The shadow of its cap. */}
				<path d="M-30 101H30" stroke="#5a2436" strokeWidth="8" strokeOpacity=".35" />
			</g>
			{children}
			<path d="M-26 90H26V99H-26ZM-26 183H26V192H-26Z" fill={`url(#${id}-cap)`} />
			<path
				d="M-24 99.5H24M-24 182.5H24"
				stroke="#ffd88a"
				strokeWidth="1.4"
				className={styles.night}
			/>
			<path d="M0 192V200M-3.5 200H3.5V220H-3.5Z" stroke="#c93a22" strokeWidth="2" fill="#c93a22" />
			<path d="M1.5 200H4.5V221H1.5Z" fill="#5f1426" fillOpacity=".6" />
		</>
	);
}
