import styles from './Batwing.module.css';

/**
 * The right half of the ship, from the middle of its head to its tail, as curves: two handles and a
 * point each. The moon it stops in front of measures 78 from the center.
 */
const HALF = [
	[2.5, -39.5, 4.2, -40.5, 5, -43],
	[5.6, -45.5, 6.4, -48, 7, -51.5],
	[7.8, -47, 8.4, -42, 8.6, -37],
	[8.8, -30, 10, -24, 12, -18],
	[14, -11.5, 19, -8, 25.5, -8],
	[32, -8, 36.6, -13, 36.6, -20],
	[36.6, -28, 32.6, -33, 32, -43.5],
	[38, -42, 44, -37.5, 49.5, -32],
	[60, -21.5, 65.8, -9, 65.8, 6],
	[65.8, 24, 57, 38, 43.5, 49.5],
	[44.5, 42, 47.2, 37, 47.2, 31],
	[47.2, 25.5, 42, 22, 36, 22],
	[29, 22, 27.5, 31, 23, 37.8],
	[21, 33, 17.5, 31, 13.5, 31],
	[7, 31, 1.6, 40, 0, 55]
] as const;
const HEAD = [0, -39.5] as const;

/** One piece, both sides: down the right one and back up the left one, which is its mirror. */
const SHIP = [
	`M${HEAD}`,
	...HALF.map((curve) => `C${curve}`),
	...HALF.map(([ax, ay, bx, by], i) => {
		const [x, y] = i === 0 ? HEAD : HALF[i - 1]!.slice(4);
		return `C${[-bx, by, -ax, ay, -x!, y]}`;
	}).reverse(),
	'Z'
].join('');

/**
 * An easter egg: some nights, a ship goes up behind the city, stops in front of the moon and leaves.
 * It is a machine: it moves as one piece, and nothing in it bends or shines. It is only a shape, in one
 * color, and the light is all behind it. It is behind every building only because it comes before them in
 * the page.
 */
export function Batwing() {
	return (
		<div className={styles.flight}>
			<div data-halo className={styles.halo} />
			<div data-ship className={styles.ship}>
				<svg viewBox="-83 -83 166 166">
					<path d={SHIP} fill="#04060b" />
				</svg>
			</div>
		</div>
	);
}

/**
 * While the ship is there, the moon is the only light: the whole page takes its color, brighter near it
 * and darker away. It goes over everything, so it is not in the sky but at the end of the page.
 */
export function Moonlight() {
	return <div data-moonlight hidden aria-hidden="true" className={styles.moonlight} />;
}
