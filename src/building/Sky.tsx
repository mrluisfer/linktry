import type { CSSProperties } from 'react';
import { seeded } from '@/lib/random.ts';
import styles from './Sky.module.css';

type Style = CSSProperties & Record<`--${string}`, string | number>;

const random = seeded(11);

/** One path of dots: a hundred stars cost the same as one shape. */
function dots(count: number) {
	return Array.from({ length: count }, () => {
		const x = Math.round(random() * 1600);
		// More of them up high, where the city does not wash them out.
		const y = Math.round(random() ** 1.5 * 620);
		return `M${x} ${y}h0`;
	}).join('');
}

const STARS = [
	{ d: dots(150), size: 1.3, opacity: 0.5 },
	{ d: dots(60), size: 2, opacity: 0.75 },
	{ d: dots(16), size: 3, opacity: 0.95 }
];

/** The few stars bright enough to be seen twinkling. */
const BRIGHT: Style[] = [
	{ left: '7%', top: '9%', '--size': '26px', '--tint': '#cfe0ff', animationDelay: '-0.4s' },
	{ left: '19%', top: '27%', '--size': '18px', '--tint': '#fff', animationDelay: '-2.1s' },
	{ left: '33%', top: '7%', '--size': '20px', '--tint': '#ffe6c4', animationDelay: '-3.2s' },
	{ left: '46%', top: '21%', '--size': '28px', '--tint': '#dbe7ff', animationDelay: '-1.3s' },
	{ left: '61%', top: '10%', '--size': '18px', '--tint': '#fff', animationDelay: '-4.4s' },
	{ left: '70%', top: '33%', '--size': '22px', '--tint': '#ffdcc2', animationDelay: '-2.8s' },
	{ left: '94%', top: '38%', '--size': '20px', '--tint': '#cfe0ff', animationDelay: '-0.9s' }
];

/** From the farthest to the nearest: what is far is smaller, paler, lower and slower. */
const CLOUDS: { shape: 'tall' | 'wide' | 'small'; style: Style }[] = [
	{
		shape: 'small',
		style: { top: '43%', '--size': 0.42, '--clear': 0.55, '--trip': '320s', '--at': 0.6 }
	},
	{
		shape: 'wide',
		style: { top: '35%', '--size': 0.5, '--clear': 0.72, '--trip': '280s', '--at': 0.72 }
	},
	{
		shape: 'small',
		style: { top: '12%', '--size': 0.72, '--clear': 0.9, '--trip': '220s', '--at': 0.85 }
	},
	{
		shape: 'wide',
		style: { top: '3%', '--size': 0.8, '--clear': 0.95, '--trip': '190s', '--at': 0.02 }
	},
	{
		shape: 'tall',
		style: { top: '8%', '--size': 1, '--clear': 1, '--trip': '160s', '--at': 0.33 }
	}
];

function Moon() {
	return (
		<svg className={styles.moon} viewBox="-60 -60 120 120">
			<defs>
				<radialGradient id="moon-light" cx="0.62" cy="0.36" r="0.72">
					<stop offset="0" stopColor="#fffdf4" />
					<stop offset="0.55" stopColor="#f3ead6" />
					<stop offset="1" stopColor="#b9adc4" />
				</radialGradient>
				<radialGradient id="moon-shade" cx="0.68" cy="0.38" r="0.74">
					<stop offset="0.62" stopColor="#1a1440" stopOpacity="0" />
					<stop offset="0.86" stopColor="#1a1440" stopOpacity="0.55" />
					<stop offset="1" stopColor="#1a1440" stopOpacity="0.92" />
				</radialGradient>
				<radialGradient id="moon-sea">
					<stop offset="0.3" stopColor="#8d86a6" stopOpacity="0.55" />
					<stop offset="1" stopColor="#8d86a6" stopOpacity="0" />
				</radialGradient>
				<clipPath id="moon-disc">
					<circle r="58" />
				</clipPath>
			</defs>
			<g clipPath="url(#moon-disc)">
				<circle r="58" fill="url(#moon-light)" />
				<g fill="url(#moon-sea)">
					<ellipse cx="-16" cy="-20" rx="25" ry="21" />
					<ellipse cx="14" cy="-22" rx="17" ry="14" />
					<ellipse cx="27" cy="-6" rx="17" ry="14" />
					<ellipse cx="-30" cy="6" rx="21" ry="28" />
					<ellipse cx="-8" cy="22" rx="18" ry="13" />
					<ellipse cx="42" cy="-20" rx="9" ry="11" />
				</g>
				<g fill="#fffdf4" fillOpacity="0.6">
					<circle cx="8" cy="40" r="3.4" />
					<circle cx="-22" cy="-2" r="2.4" />
					<circle cx="30" cy="20" r="2" />
					<circle cx="-2" cy="4" r="1.7" />
				</g>
				<circle r="58" fill="url(#moon-shade)" />
			</g>
		</svg>
	);
}

/** Air, light and weather over the city. Decoration: nothing here is read or touched. */
export function Sky() {
	return (
		<div className={styles.sky} aria-hidden="true">
			<div className={styles.night}>
				<svg className={styles.stars} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMin slice">
					{STARS.map(({ d, size, opacity }) => (
						<path key={size} d={d} strokeWidth={size} opacity={opacity} />
					))}
				</svg>
				{BRIGHT.map((style, i) => (
					<span key={i} className={`loop ${styles.bright}`} style={style} />
				))}
				<div className={styles.moonlight} />
				<Moon />
			</div>
			<div className={styles.day}>
				<div className={styles.sun} />
			</div>
			{CLOUDS.map(({ shape, style }, i) => (
				<div key={i} data-cloud className={`loop ${styles.cloud} ${styles[shape]}`} style={style} />
			))}
			<div className={styles.bloom} />
			<svg className={styles.town} viewBox="0 0 1400 380" preserveAspectRatio="xMidYMax slice">
				<linearGradient id="town-haze" x2="0" y2="1">
					<stop offset="0.2" stopColor="var(--sky2)" stopOpacity="0" />
					<stop offset="0.85" stopColor="var(--sky2)" stopOpacity="0.6" />
				</linearGradient>
				<path
					fill="var(--far)"
					d="M0 380V190h90v-60h110v90h70V90h36V40h10v50h44v140h90v-80h130v60h80V110l60-50 60 50v90h90v-70h120v100h70V80h100v150h80v-70h100v220Z"
				/>
				<path fill="url(#town-haze)" d="M0 60h1400v320H0Z" />
				<path
					fill="var(--near)"
					d="M0 380V270h150v-40h90v60h140v-70h70v90h180v-50h120v40h150v-90h110v70h130v-40h100v60h160v110Z"
				/>
			</svg>
		</div>
	);
}
