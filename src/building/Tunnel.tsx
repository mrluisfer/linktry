import { archPath, shadow, type Arch, type Mouth, type Post } from './exit.ts';
import styles from './Exit.module.css';

/**
 * What is inside of the arch of the facade. One light does it all, that of the platform: what it reaches is
 * warm, what gives it the back is dark with a bright edge, and both cool down on the way to the street.
 */

/** From the light of the platform to the street. */
const VAULT = ['#fff6da', '#ffe0a3', '#e5a06f', '#a2647a', '#564079', '#29234f'] as const;
/** The face of each rib that looks at the visitor: it is against the light. */
const RIB = ['#cf9a75', '#a66f69', '#6b476b', '#3f3162', '#2c2550', '#211c43'] as const;
/** Its inner side, where the light arrives in full. */
const EDGE = ['#fff8e2', '#fff0c6', '#ffcf8e', '#e69a76', '#a06b88', '#6b568a'] as const;
const AT = [0, 0.22, 0.42, 0.62, 0.82, 1] as const;

const STEP = ['#4a4475', '#7d5a7c', '#c08a72', '#f2c38c'] as const;
const RAIL = ['#9f2f24', '#cf3f26', '#ee6a3c'] as const;

/** How thick the wall of the facade is, seen from the front. */
const JAMB = 15;

export const n = (value: number) => Math.round(value * 10) / 10;

/** A color of a scale, from 0 to 1, without `color-mix()`: the server works it out once. */
function tone(scale: readonly string[], t: number): string {
	const at = Math.min(t, 0.9999) * (scale.length - 1);
	const parts = (color: string) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
	const [from, to] = [parts(scale[Math.floor(at)]!), parts(scale[Math.floor(at) + 1]!)];
	const mixed = from.map((value, i) => Math.round(value + (to[i]! - value) * (at % 1)));
	return `#${mixed.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

export function Tunnel({ of, id }: { of: Mouth; id: string }) {
	const { height, arches, steps, gates, light, posts } = of;
	const [front, ...inner] = arches as [Arch, ...Arch[]];
	const [landing, first] = [steps.at(-1)!, steps[0]!];
	const from = `translate(0 ${n(light.y)}) scale(${n(light.wide)} ${n(light.tall)})`;
	const ring = `${archPath(front)}${archPath(front, -JAMB)}`;
	const stairs = `M${n(-landing.far)} ${n(landing.from)}H${n(landing.far)}L${n(first.near)} ${height}H${n(-first.near)}Z`;
	return (
		<>
			<defs>
				{Object.entries({ vault: VAULT, rib: RIB, edge: EDGE }).map(([name, scale]) => (
					<radialGradient
						key={name}
						id={`${id}-${name}`}
						gradientUnits="userSpaceOnUse"
						cx="0"
						cy="0"
						r="1"
						gradientTransform={from}
					>
						{scale.map((color, i) => (
							<stop key={color} offset={AT[i]} stopColor={color} />
						))}
					</radialGradient>
				))}
				<radialGradient
					id={`${id}-haze`}
					gradientUnits="userSpaceOnUse"
					cx="0"
					cy="0"
					r="1"
					gradientTransform={from}
				>
					<stop offset="0" stopColor="#fff0c4" stopOpacity=".42" />
					<stop offset=".22" stopColor="#ffd592" stopOpacity=".36" />
					<stop offset=".5" stopColor="#ff9d62" stopOpacity=".17" />
					<stop offset="1" stopColor="#ff7f5c" stopOpacity="0" />
				</radialGradient>
				{/* One step: the next one leaves its back in the dark, its edge shines, and then it falls. */}
				<linearGradient id={`${id}-dark`} x2="0" y2="1">
					<stop stopColor="#1a1236" stopOpacity=".5" />
					<stop offset=".34" stopColor="#1a1236" stopOpacity="0" />
					<stop offset=".43" stopColor="#1a1236" stopOpacity="0" />
					<stop offset=".44" stopColor="#1a1236" stopOpacity=".74" />
					<stop offset="1" stopColor="#1a1236" stopOpacity=".36" />
				</linearGradient>
				<linearGradient id={`${id}-lit`} x2="0" y2="1">
					<stop offset=".08" stopColor="#ffe6b0" stopOpacity="0" />
					<stop offset=".34" stopColor="#ffe6b0" stopOpacity=".5" />
					<stop offset=".36" stopColor="#fffaea" />
					<stop offset=".44" stopColor="#fffaea" />
					<stop offset=".45" stopColor="#fffaea" stopOpacity="0" />
				</linearGradient>
				<linearGradient id={`${id}-sides`}>
					<stop stopColor="#150e2c" stopOpacity=".72" />
					<stop offset=".3" stopColor="#150e2c" stopOpacity="0" />
					<stop offset=".7" stopColor="#150e2c" stopOpacity="0" />
					<stop offset="1" stopColor="#150e2c" stopOpacity=".72" />
				</linearGradient>
				<linearGradient
					id={`${id}-away`}
					gradientUnits="userSpaceOnUse"
					x1="0"
					x2="0"
					y1={n(landing.from)}
					y2={height}
				>
					<stop stopColor="#1f1440" stopOpacity=".85" />
					<stop offset=".35" stopColor="#1f1440" stopOpacity=".42" />
					<stop offset=".85" stopColor="#1f1440" stopOpacity="0" />
				</linearGradient>
				{/* The first steps are already outside: the sky lights them, and cold. */}
				<linearGradient id={`${id}-street`} x2="0" y1="1" y2="0">
					<stop stopColor="#c4d2ff" stopOpacity=".5" />
					<stop offset=".5" stopColor="#c4d2ff" stopOpacity="0" />
				</linearGradient>
				{/* The low walls of the stairs, from the light to the street. */}
				{[
					['wall', '#c98b6d', '#6d4a71', '#2b2550'],
					['top', '#ffe2ab', '#b98292', '#6f6a9c']
				].map(([name, ...colors]) => (
					<linearGradient
						key={name}
						id={`${id}-${name}`}
						gradientUnits="userSpaceOnUse"
						x1={n(posts.at(-1)!.x)}
						x2={front.half}
						y1="0"
						y2="0"
					>
						{colors.map((color, i) => (
							<stop key={color} offset={[0.1, 0.5, 1][i]} stopColor={color} />
						))}
					</linearGradient>
				))}
				<linearGradient id={`${id}-gate`} x2="0" y2="1">
					<stop stopColor="#8a6473" />
					<stop offset=".3" stopColor="#57415f" />
					<stop offset="1" stopColor="#33274a" />
				</linearGradient>
				<linearGradient id={`${id}-jamb`}>
					<stop stopColor="#fff" stopOpacity=".85" />
					<stop offset=".3" stopColor="#fff" stopOpacity=".3" />
					<stop offset=".5" stopColor="#fff" stopOpacity="0" />
				</linearGradient>
				<filter id={`${id}-soft`} x="-20%" y="-20%" width="140%" height="140%">
					<feGaussianBlur stdDeviation="7" />
				</filter>
				<filter id={`${id}-thin`} x="-20%" y="-20%" width="140%" height="140%">
					<feGaussianBlur stdDeviation="2.2" />
				</filter>
				<clipPath id={`${id}-front`}>
					<path d={archPath(front)} />
				</clipPath>
				<clipPath id={`${id}-inside`}>
					<path d={archPath(front, -JAMB)} />
				</clipPath>
			</defs>

			{/* The thickness of the wall: the sun or the moon light the side that looks at them. */}
			<path d={ring} fillRule="evenodd" className={styles.jamb} />
			<path d={ring} fillRule="evenodd" fill={`url(#${id}-jamb)`} className={styles.fromRight} />
			<g transform="scale(-1 1)">
				<path d={ring} fillRule="evenodd" fill={`url(#${id}-jamb)`} className={styles.fromLeft} />
			</g>

			<g clipPath={`url(#${id}-inside)`}>
				<path d={archPath(front)} fill={`url(#${id}-vault)`} />
				{inner.map((arch, i) => {
					const t = (i + 1) / inner.length;
					return (
						<g key={arch.top}>
							{/* It keeps the light from the piece of vault that is in front of it. */}
							<path
								d={archPath(arch, arch.thick + 13 - t * 7)}
								fill="#160e30"
								opacity={n(0.9 - t * 0.35)}
								filter={`url(#${id}-${i ? 'thin' : 'soft'})`}
							/>
							<path d={archPath(arch, arch.thick)} fill={`url(#${id}-rib)`} />
							<path d={archPath(arch)} fill={`url(#${id}-edge)`} />
							<path d={archPath(arch, t * 4 - 7.5)} fill={`url(#${id}-vault)`} />
						</g>
					);
				})}

				<Gates at={gates} y={n(landing.from - 4)} id={id} />

				{steps.map(({ from, to, far, near, light }) => {
					const step = `M${n(-far)} ${n(from)}H${n(far)}L${n(near)} ${n(to)}H${n(-near)}Z`;
					return (
						<g key={from}>
							<path d={step} fill={tone(STEP, light)} />
							<path d={step} fill={`url(#${id}-dark)`} />
							<path d={step} fill={`url(#${id}-lit)`} fillOpacity={n(0.22 + light * 0.7)} />
						</g>
					);
				})}
				<path d={stairs} fill={`url(#${id}-sides)`} />
				<path d={stairs} fill={`url(#${id}-street)`} className={styles.street} />
				<g filter={`url(#${id}-thin)`} fill={`url(#${id}-away)`}>
					{gates.map((x) => (
						<path key={x} d={shadow(of, x, 7, landing.from, height)} />
					))}
				</g>
				{/* Yellow, to feel with the feet that the stairs begin. */}
				<path
					d={`M${n(-landing.far)} ${n(landing.from - 3)}H${n(landing.far)}`}
					stroke="#ffcb52"
					strokeWidth="5"
				/>

				{[-1, 1].map((side) => (
					<Side key={side} of={of} side={side} id={id} />
				))}

				{/* The air between: the farther something is, the more light there is in front of it. */}
				<path d={archPath(front)} fill={`url(#${id}-haze)`} className={styles.haze} />
				{/* The edge of the facade leaves its own shadow on what is right behind. */}
				<path
					d={`${archPath(front, 90)}${archPath(front, -JAMB)}`}
					fillRule="evenodd"
					fill="#120b2b"
					filter={`url(#${id}-soft)`}
					className={styles.within}
				/>
			</g>
		</>
	);
}

/** The gates of the tickets, against the light. They are open: whoever gets here has arrived. */
function Gates({ at, y, id }: { at: number[]; y: number; id: string }) {
	return at.map((x) => (
		<g key={x} transform={`translate(${n(x)} ${y})`}>
			{/* Its two doors of glass, folded to the sides: the light goes through them. */}
			<path d="M-12-23H12V-8H-12Z" fill="#3fc0a8" fillOpacity=".82" />
			<path d="M-12-23H12" stroke="#d8fff0" strokeWidth="1.2" />
			<path d="M-7 1V-34L-4-38H4L7-34V1Z" fill={`url(#${id}-gate)`} />
			{/* The light goes around it. */}
			<path d="M-7 0V-34L-4-38H4L7-34V0" fill="none" stroke="#fff3cf" strokeWidth="1.3" />
			<path d="M-4.5-29H4.5V-19H-4.5Z" fill="#0f2d2c" />
			<path d="M0-21V-27M-2.8-24.2 0-27 2.8-24.2" stroke="#8dffc0" strokeWidth="1.5" fill="none" />
		</g>
	));
}

/** One side of the stairs: a wall as high as a hand, and the vermilion rail on it. */
function Side({ of, side, id }: { of: Mouth; side: number; id: string }) {
	const { height, arches, posts } = of;
	const [front, second] = arches as [Arch, Arch];
	const [near, far] = [posts[0]!, posts.at(-1)!];
	const at = (y: number) => far.x + ((y - far.y) * (near.x - far.x)) / (near.y - far.y);
	const start = `${n(at(second.foot))} ${n(second.foot - 26)}`;
	const end = `${front.half} ${height - 128}`;
	const rail = (up: number, lift = 0) =>
		`M${posts.map(({ x, y, tall }) => `${n(x)} ${n(y - tall * up - lift)}`).join('L')}`;
	return (
		<g transform={`scale(${side} 1)`}>
			<path
				d={`M${start}V${n(second.foot)}L${n(at(height))} ${height}H${front.half}L${end}Z`}
				fill={`url(#${id}-wall)`}
			/>
			<path
				d={`M${start}L${end}v9L${n(at(second.foot))} ${n(second.foot - 21)}Z`}
				fill={`url(#${id}-top)`}
			/>
			{/* Where the wall meets the steps, no light gets in. */}
			<path
				d={`M${n(at(second.foot))} ${n(second.foot)}L${n(at(height))} ${height}`}
				stroke="#120b2b"
				strokeOpacity=".6"
				strokeWidth="9"
				filter={`url(#${id}-thin)`}
			/>
			{[0.56, 0.88].map((up) => (
				<g key={up} fill="none" strokeLinejoin="round">
					<path d={rail(up)} stroke="#7c2029" strokeWidth={up * 8} />
					<path d={rail(up, up * 1.4)} stroke="#d5452a" strokeWidth={up * 4.8} />
					<path d={rail(up, up * 2.6)} stroke={`url(#${id}-top)`} strokeWidth={up * 1.7} />
				</g>
			))}
			{posts.map((post, i) => (
				<Pole key={post.y} of={post} light={i / (posts.length - 1)} />
			))}
		</g>
	);
}

/** A post of the rail: round, with the light of the platform on its inner side. */
function Pole({ of: { x, y, tall }, light }: { of: Post; light: number }) {
	return (
		<g transform={`translate(${n(x)} ${n(y)}) scale(${(tall / 104).toFixed(2)})`}>
			<ellipse cx="6" rx="17" ry="4" fill="#120b2b" fillOpacity=".5" />
			<path d="M-6 0V-100H6V0Z" fill={tone(RAIL, light)} />
			<path d="M0 0V-100H6V0Z" fill="#4d1230" fillOpacity=".36" />
			<path d="M3.4 0V-100H6V0Z" fill="#35092c" fillOpacity=".5" />
			<path
				d="M-4.9 0V-96"
				stroke="#ffd9a0"
				strokeWidth="2.2"
				strokeOpacity={n(0.45 + light * 0.5)}
			/>
			{/* Bronze, green with the years: the drop that ends the posts of old bridges. */}
			<path
				d="M-7.5-96V-109H7.5V-96ZM-5-109C-12-119-6-126 0-134 6-126 12-119 5-109Z"
				fill="#3f8f83"
			/>
			<path
				d="M1-96V-109C7-118 4-127 0-134 6-126 12-119 5-109H7.5V-96Z"
				fill="#173f4a"
				fillOpacity=".62"
			/>
			<path
				d="M-5.6-97V-107M-5.4-112C-8.4-118-5-123-2-127.5"
				stroke="#d9ffe6"
				strokeWidth="1.8"
				strokeLinecap="round"
				fill="none"
				strokeOpacity={n(0.5 + light * 0.4)}
			/>
			<path d="M-7.5-104H7.5M-5-109.5H5" stroke="#1d4f4b" strokeWidth="2" />
		</g>
	);
}
