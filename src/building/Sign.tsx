import { write } from './brush.ts';
import { Eave } from './Eave.tsx';
import { Lantern, LanternPaint, PAPER } from './Lantern.tsx';
import { blossom } from './sakura.ts';
import styles from './Sign.module.css';

/** A word written with a brush: the letters stand close, as a hand leaves them. */
function Word({ word }: { word: string }) {
	const letters = write(word);
	const wide = letters.length * 92 + 8;
	return (
		<svg viewBox={`-4 -4 ${wide} 106`} className={styles.word}>
			{letters.map(({ ink, bare }, i) => (
				<g key={i} transform={`translate(${i * 92} 0)`}>
					<path d={ink} className={styles.edge} />
					<path d={ink} className={styles.ink} />
					<path d={bare} className={styles.bare} />
				</g>
			))}
		</svg>
	);
}

/**
 * The sign of the house, as the old shops of Japan had theirs: on the roof, under a roof of its own. Luis's name
 * is on the board, and the lanterns below say what one hears on entering a restaurant.
 */
export function Sign({
	name,
	kana,
	welcome
}: {
	name: string;
	kana: string;
	welcome: { jp: string; en: string };
}) {
	const [first = '', last = ''] = kana.split('・');
	return (
		<div data-sign className={styles.gate}>
			<div className={styles.glow} aria-hidden="true" />
			<div className={styles.floor} aria-hidden="true" />
			<div className={styles.post} aria-hidden="true" />
			<div className={`${styles.post} ${styles.right}`} aria-hidden="true" />
			<div className={styles.board}>
				<Grain />
				<div className={styles.light} aria-hidden="true" />
				<div lang="ja" className={styles.kana} aria-hidden="true">
					<Word word={first} />
					<Word word="・" />
					<Word word={last} />
				</div>
				<h1 className={styles.name}>{name}</h1>
				<Seal />
				<Fittings />
			</div>
			<div className={styles.tiles} aria-hidden="true">
				<Eave wings />
				<div className={styles.under} />
			</div>
			<p className={styles.beam}>
				<span>{welcome.en}</span>
			</p>
			<p lang="ja" className="sr-only">
				{welcome.jp}
			</p>
			<Lanterns word={welcome.jp} />
		</div>
	);
}

/** What takes each lantern in the row, in the units of its drawing. */
const APART = 82;
const TALL = 142;

/**
 * One letter in each lantern, red and cream by turns. Each one hangs from its cord, and the wind of the branches
 * swings it: what hangs turns the other way, so its lower end goes to the right as they do.
 */
function Lanterns({ word }: { word: string }) {
	const letters = [...word];
	return (
		<div className={styles.lanterns} aria-hidden="true">
			<svg viewBox={`0 82 ${letters.length * APART} ${TALL}`} className={styles.halos}>
				<LanternPaint id="welcome" />
				<defs>
					{/* Two lights on the round of the paper: the sky decides how much of each. */}
					<linearGradient id="welcome-sun">
						<stop offset=".06" stopColor="#fffdf0" stopOpacity="0" />
						<stop offset=".24" stopColor="#fffdf0" className={styles.sunLeft} />
						<stop offset=".48" stopColor="#fffdf0" stopOpacity="0" />
						<stop offset=".76" stopColor="#fffdf0" className={styles.sunRight} />
						<stop offset=".94" stopColor="#fffdf0" stopOpacity="0" />
					</linearGradient>
					<radialGradient id="welcome-halo">
						<stop stopColor="#ffd28a" stopOpacity=".95" />
						<stop offset=".42" stopColor="#ff9f4e" stopOpacity=".42" />
						<stop offset="1" stopColor="#ff7a3c" stopOpacity="0" />
					</radialGradient>
				</defs>
				{letters.map((_, i) => (
					<circle
						key={i}
						cx={(i + 0.5) * APART}
						cy="141"
						r="104"
						fill="url(#welcome-halo)"
						className={styles.night}
					/>
				))}
			</svg>
			{letters.map((letter, i) => (
				<div key={i} data-joint="-11 0.009" className={styles.hanging}>
					<svg viewBox={`${APART / -2} 82 ${APART} ${TALL}`}>
						<path d="M0 82V92" stroke="#17101e" strokeWidth="3" />
						<Lantern id="welcome" red={i % 2 === 0}>
							<path d={PAPER} fill="url(#welcome-sun)" className={styles.sun} />
							<text y="157" className={styles.letter}>
								{letter}
							</text>
						</Lantern>
					</svg>
				</div>
			))}
		</div>
	);
}

/** The wood of the board: a wide plank, cut along the tree. */
function Grain() {
	const veins = Array.from({ length: 15 }, (_, i) => {
		const y = Math.round(4 + i * 6.6);
		const bend = Math.round(Math.sin(i * 1.9) * 4);
		return `M0 ${y}C220 ${y + bend} 340 ${y - bend * 2} 540 ${y - bend}S860 ${y + bend * 2} 1000 ${y}`;
	});
	return (
		<svg
			viewBox="0 0 1000 100"
			preserveAspectRatio="none"
			className={styles.grain}
			aria-hidden="true"
		>
			<path d={veins.join('')} vectorEffect="non-scaling-stroke" />
		</svg>
	);
}

/** The red seal with which a scroll is signed. Here it is a cherry blossom. */
function Seal() {
	return (
		<svg viewBox="0 0 40 40" className={styles.seal} aria-hidden="true">
			<path d="M3 5Q3 2 6 2.500L35 2Q38 2 37.5 6L38 34Q38 38 34 37.500L6 38Q2 38 2.5 34Z" />
			<path d={blossom()} transform="translate(20 20.5) scale(1.7)" className={styles.cut} />
		</svg>
	);
}

/** Bronze on the four corners of the frame. */
function Fittings() {
	return [styles.a, styles.b, styles.c, styles.d].map((corner) => (
		<svg
			key={corner}
			viewBox="0 0 34 34"
			className={`${styles.fitting} ${corner}`}
			aria-hidden="true"
		>
			<path d="M0 0H31C34 6 27 11 21 9.5 15 8 12 11 9.5 15 11 21 11 27 6 31 4 33 1 33 0 31Z" />
			<circle cx="6" cy="6" r="2.2" className={styles.rivet} />
		</svg>
	));
}
