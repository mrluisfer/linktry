import { useId } from 'react';
import styles from './Eave.module.css';
import { blossom } from './sakura.ts';

/** Where each course of tiles ends: they look closer together as the roof goes up. */
const COURSES = [13, 17.5, 23, 29.5];

/** How much each column of a corner goes up, from where the roof begins to bend to its tip. */
const LIFT = [0, 1.5, 6, 13.5, 24, 38];

/**
 * What every eave of the page is made of: one column of tiles and one corner. It goes once in the page, before
 * the first of them.
 *
 * The column, from the ridge down: the round tiles in rows, over the curved ones; the seal that closes each row,
 * and between seals the tile the rain drips from; the red board, and the two rows of rafters that go into the
 * dark until they reach the wall.
 *
 * The corner is where the roof turns. Its last columns go up little by little, each one sheared so that it meets
 * the next, and a ridge comes down over their ends and flies out. x = 0 is the corner of the wall.
 */
export function EavePaint() {
	return (
		<svg className={`${styles.eave} ${styles.paint}`} aria-hidden="true">
			<defs>
				<linearGradient id="eave-tube">
					<stop stopColor="var(--tile-deep)" />
					<stop offset=".32" stopColor="var(--tile-lit)" />
					<stop offset=".6" stopColor="var(--tile)" />
					<stop offset="1" stopColor="var(--tile-deep)" />
				</linearGradient>
				<radialGradient id="eave-seal" cx=".4" cy=".25" r=".85">
					<stop stopColor="var(--tile-lit)" />
					<stop offset=".5" stopColor="var(--tile)" />
					<stop offset="1" stopColor="var(--tile-deep)" />
				</radialGradient>
				<linearGradient id="eave-drip" x2="0" y2="1">
					<stop stopColor="var(--tile-deep)" />
					<stop offset=".55" stopColor="var(--tile)" />
					<stop offset="1" stopColor="var(--tile-lit)" />
				</linearGradient>
				<linearGradient id="eave-slope" x2="0" y2="1">
					<stop stopColor="#0c0a20" stopOpacity=".62" />
					<stop offset=".3" stopColor="#0c0a20" stopOpacity=".22" />
					<stop offset=".8" stopColor="#0c0a20" stopOpacity="0" />
				</linearGradient>
				<linearGradient id="eave-ridge" x2="0" y2="1">
					<stop stopColor="var(--tile-lit)" />
					<stop offset=".4" stopColor="var(--tile)" />
					<stop offset="1" stopColor="var(--tile-deep)" />
				</linearGradient>
				<linearGradient id="eave-board" x2="0" y2="1">
					<stop stopColor="#4f1220" />
					<stop offset=".7" stopColor="#b93222" />
					<stop offset="1" stopColor="#e2583a" />
				</linearGradient>
				{/* The light of the street only reaches the ends of the rafters. */}
				<linearGradient id="eave-under" x2="0" y2="1">
					<stop stopColor="#160a1e" stopOpacity="0" />
					<stop offset=".45" stopColor="#160a1e" stopOpacity=".5" />
					<stop offset="1" stopColor="#100818" stopOpacity=".96" />
				</linearGradient>
				<g id="eave-column">
					{/* Under the board: what is farther is lower and darker. */}
					<path d="M0 50H26V74H0Z" fill="#3a1420" />
					<path d="M3 58H9V74H3ZM16 58H22V74H16Z" fill="#8e2a22" />
					<path d="M3 58H4.4V74H3ZM16 58H17.400V74H16Z" fill="#c8482f" />
					<path d="M0 50H26V74H0Z" fill="url(#eave-under)" />
					<path d="M3.5 64H8.500V68.500H3.500ZM16.5 64H21.500V68.500H16.500Z" fill="#7a4a46" />
					<path d="M2 53H10V60H2ZM15 53H23V60H15Z" fill="#c33a25" />
					<path
						d="M3.3 54.300H8.700V58.700H3.300ZM16.3 54.300H21.700V58.700H16.300Z"
						className={styles.tip}
					/>
					<path d="M0 50H26V55H0Z" fill="#12081a" fillOpacity=".5" />
					<path d="M0 44H26V52H0Z" fill="url(#eave-board)" />

					{/* The curved tiles, one over another, and the round ones that cover their joints. */}
					<path d="M0 8H26V43H0Z" className={styles.deep} />
					<path
						d={COURSES.map(
							(y) =>
								`M-7 ${y}Q0 ${y + 4} 7 ${y}V${y - 3}H-7ZM19 ${y}Q26 ${y + 4} 33 ${y}V${y - 3}H19Z`
						).join('')}
						className={styles.tile}
					/>
					<path
						d={COURSES.map((y) => `M-7 ${y}Q0 ${y + 4} 7 ${y}M19 ${y}Q26 ${y + 4} 33 ${y}`).join(
							''
						)}
						className={styles.edge}
					/>
					<path d="M7 8H19L19.5 40H6.500Z" fill="url(#eave-tube)" />
					<path
						d={COURSES.map((y) => `M6.6 ${y - 1}Q13 ${y + 2.5} 19.4 ${y - 1}`).join('')}
						className={styles.joint}
					/>
					<rect y="8.35" width="1.3" height="30.3" rx=".65" className={styles.gleam} />
					<path d="M0 8H26V43H0Z" fill="url(#eave-slope)" />

					{/* The tile that drips, and the seal. Each leaves its shadow on the board. */}
					<path
						d="M-8 37Q0 42 8 37V42Q5 47 0 51-5 47-8 42ZM18 37Q26 42 34 37V42Q31 47 26 51 21 47 18 42Z"
						fill="#0c0718"
						fillOpacity=".55"
					/>
					<path
						d="M-8 34Q0 39 8 34V39Q5 44 0 48-5 44-8 39ZM18 34Q26 39 34 34V39Q31 44 26 48 21 44 18 39Z"
						fill="url(#eave-drip)"
					/>
					<path
						d="M-8 39Q-5 44 0 48 5 44 8 39M18 39Q21 44 26 48 31 44 34 39"
						className={styles.shine}
					/>
					<circle cx="13.5" cy="41.5" r="8.4" fill="#0c0718" fillOpacity=".6" />
					<circle cx="13" cy="39" r="8.2" fill="url(#eave-seal)" />
					<circle cx="13" cy="39" r="5.4" className={styles.groove} />
					<circle cx="13" cy="39" r="2.3" className={styles.heart} />
					<path d="M6 36A7.6 7.6 0 0 1 20 36" className={styles.shine} />

					<path d="M0 0H26V9H0Z" fill="url(#eave-ridge)" />
					<path d="M0 0H26V1.4H0Z" className={styles.bright} />
					<path d="M0 5H26V6H0Z" className={styles.deep} />
					<path d="M0 9H26V12H0Z" fill="#0a0818" fillOpacity=".5" />
				</g>
				<clipPath id="eave-wing">
					<path d="M74 0H66C48 7 22 9-4 9.5-30 8-48 4-58-4V16L0 61 22 68 48 72.5 74 74Z" />
				</clipPath>
				<linearGradient id="eave-hip" x2="0" y2="1">
					<stop stopColor="var(--tile-lit)" />
					<stop offset=".5" stopColor="var(--tile)" />
					<stop offset="1" stopColor="var(--tile-deep)" />
				</linearGradient>
				<g id="eave-corner">
					<g clipPath="url(#eave-wing)">
						{LIFT.slice(1).map((lift, i) => {
							const before = LIFT[i]!;
							return (
								<use
									key={lift}
									href="#eave-column"
									transform={`matrix(1 ${((lift - before) / 26).toFixed(3)} 0 1 ${48 - i * 26} ${-lift})`}
								/>
							);
						})}
						{/* What the wing keeps from the light as it goes away from the wall. */}
						<path d="M26 74V56L-58 12V20L0 74Z" fill="#100818" fillOpacity=".5" />
					</g>
					<path
						d="M84 0C58 5 22 6-4 6.5-34 5-54-4-68-26-62 0-44 16-4 17 24 17 56 14 84 8Z"
						className={styles.deep}
					/>
					<path
						d="M84 0C58 5 22 6-4 6.5-34 5-54-4-68-26-60-3-42 12-4 13 24 13.5 56 10 84 5Z"
						fill="url(#eave-hip)"
					/>
					<path
						d="M50 4 52 13M30 6.5 31 16M10 7 10 17M-10 6.5-11 16.500M-28 4-31 14M-44-3-48 5.500M-55-11-59-5"
						className={styles.joint}
					/>
					<path d="M82 1C56 5.5 22 7-4 7.5-34 6-53-3-66-22" className={styles.shine} />
					<path d="M-61-14C-65-20-67-27-67-33-62-28-59-22-57-15Z" className={styles.gold} />
				</g>
			</defs>
		</svg>
	);
}

/**
 * A skirt of tiles, as the one that separates the floors of a pagoda. EavePaint has to be in the page.
 *
 * `grand` is for where the building begins and ends: its corners have a bell. With `wings` it has its corners in
 * any window: its width has to be 148 px and an even number of columns of 26.
 */
export function Eave({ grand = false, wings = false }: { grand?: boolean; wings?: boolean }) {
	const id = `${useId()}tiles`;
	return (
		<div className={`${styles.eave} ${wings ? styles.wings : ''}`} aria-hidden="true">
			<div className={styles.cast} />
			<svg className={styles.roof}>
				<pattern id={id} x="50%" width="26" height="74" patternUnits="userSpaceOnUse">
					<use href="#eave-column" />
				</pattern>
				<rect width="100%" height="74" fill={`url(#${id})`} className={styles.field} />
			</svg>
			<Corner bell={grand} />
			<Corner bell={grand} right />
		</div>
	);
}

function Corner({ bell, right = false }: { bell: boolean; right?: boolean }) {
	return (
		<svg
			viewBox="-70 -34 154 124"
			width="154"
			height="124"
			className={`${styles.corner} ${right ? styles.right : ''}`}
		>
			{bell && (
				<g transform="translate(-44 22)">
					<path d="M0-4V6" stroke="#1b1020" strokeWidth="1.4" />
					<path d="M-7 24C-4 20-6 7 0 6 6 7 4 20 7 24Z" fill="#3f8f83" />
					<path d="M0 6C6 7 4 20 7 24H1C2 18 2 11 0 6Z" fill="#163c46" fillOpacity=".65" />
					<path d="M-4 20C-3.4 16-3.8 11-1.8 9" className={styles.shine} />
					<path d="M0 24V30M-3 30H3V37H-3Z" stroke="#1d4f4b" fill="#2c6d66" />
				</g>
			)}
			<use href="#eave-corner" />
		</svg>
	);
}

/** The top of the building: flat tiles, one over another, and a row of round ones that closes them. */
export function Ridge({ className }: { className?: string }) {
	return (
		<div className={`${styles.crown} ${className}`} aria-hidden="true">
			<svg className={styles.roof}>
				<defs>
					<linearGradient id="ridge-round" x2="0" y2="1">
						<stop stopColor="var(--tile)" />
						<stop offset=".28" stopColor="var(--tile-lit)" />
						<stop offset=".6" stopColor="var(--tile)" />
						<stop offset="1" stopColor="var(--tile-deep)" />
					</linearGradient>
					<pattern id="ridge" x="50%" width="52" height="34" patternUnits="userSpaceOnUse">
						<path d="M0 10H52V34H0Z" className={styles.deep} />
						<path
							d="M0 12H51V17H0ZM0 19H25V24H0ZM27 19H52V24H27ZM0 26H51V31H0Z"
							className={styles.tile}
						/>
						<path d="M0 12.5H51M0 19.5H25M27 19.5H52M0 26.5H51" className={styles.shine} />
						<path d="M0 10H52V14H0Z" fill="#0a0818" fillOpacity=".45" />
						<path d="M0 0H52V11H0Z" fill="url(#ridge-round)" />
						<path d="M1 0Q4 5.5 1 11M27 0Q30 5.5 27 11" className={styles.joint} />
					</pattern>
				</defs>
				<rect width="100%" height="34" fill="url(#ridge)" />
			</svg>
			<RidgeEnd />
			<RidgeEnd right />
		</div>
	);
}

/** The tile that closes a ridge. In the old roofs it has a face that scares bad luck away; here, a blossom. */
function RidgeEnd({ right = false }: { right?: boolean }) {
	return (
		<svg viewBox="0 0 56 64" className={`${styles.end} ${right ? styles.right : ''}`}>
			<path
				d="M8 64V52C-1 52-2 40 7 39 2 30 8 21 16 22 15 11 21 4 28 2 35 4 41 11 40 22 48 21 54 30 49 39 58 40 57 52 48 52V64Z"
				className={styles.deep}
			/>
			<path
				d="M11 62V49C4 49 4 42 11 42 6 32 11 25 19 26 18 14 23 8 28 6 33 8 38 14 37 26 45 25 50 32 45 42 52 42 52 49 45 49V62Z"
				className={styles.tile}
			/>
			<path
				d="M11 61V49C4 49 4 42 11 42 6 32 11 25 19 26 18 14 23 8 28 6"
				className={styles.shine}
			/>
			<circle cx="28" cy="38" r="12" className={styles.deep} />
			<path d={blossom()} transform="translate(28 38)" className={styles.gold} />
			<circle cx="28" cy="38" r="2" className={styles.deep} />
			<path d="M28 11V19M23.5 15 28 19 32.5 15" className={styles.shine} />
		</svg>
	);
}
