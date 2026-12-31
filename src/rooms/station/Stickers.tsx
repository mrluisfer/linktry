import type { CSSProperties, ReactNode } from 'react';
import styles from './Stickers.module.css';

const INK = '#1b1626';
const PAINT = '#dfe5ef';
const DELA = 'var(--font-dela)';
const ZEN = 'var(--font-zen)';

type Place = {
	/** From the left wall, so none of them falls on a pillar: there is one every 310 px, from 214 to 248. */
	x: number;
	/** From the ceiling, or from the foot of the wall when it is one of the low ones. */
	y: number;
	/** Hung a little askew, in degrees. */
	tilt?: number;
	/** Down where the train covers it: it shows between one train and the next. */
	low?: boolean;
};

function Sticker({
	x,
	y,
	tilt = 0,
	low,
	width,
	height,
	children
}: Place & { width: number; height: number; children: ReactNode }) {
	return (
		<svg
			className={low ? styles.low : styles.high}
			width={width}
			height={height}
			viewBox={`0 0 ${width} ${height}`}
			style={{ '--x': `${x}px`, '--y': `${y}px`, rotate: `${tilt}deg` } as CSSProperties}
		>
			{children}
		</svg>
	);
}

/* ---------- painted on the tiles, with a stencil ---------- */

const STENCILS = {
	/** The gate of a shrine. */
	torii:
		'M4 7Q19 11.5 34 7L32.5 12.5Q19 15.5 5.5 12.5ZM10.5 13.7H14.5L14.2 18.5H17.3V14.1H20.7V18.5H23.8L23.5 13.7H27.5L27.7 18.5H29.5V22H27.9L28.5 35H24.5L23.9 22H14.1L13.5 35H9.5L10.1 22H8.5V18.5H10.3Z',
	/** The mask of the fox that guards it. */
	fox: 'M6 4 14.5 12Q19 10.5 23.5 12L32 4 32 19Q29 28.5 19 35 9 28.5 6 19ZM11 19.500Q12.5 23.5 17 23 15.5 18.5 11 19.500ZM27 19.500Q25.5 23.5 21 23 22.5 18.5 27 19.500ZM17 28.500H21L19 31.200Z',
	/** The one that lives on the moon. */
	rabbit:
		'M8 34Q3 24 12 19.5 8.5 8 12 3 16.5 7.5 16.5 16.5 18.5 7 23.5 5 24.5 12 20 18.5 26 21 24.5 25.5 34 26.5 32.5 34ZM14 22.200A1.3 1.3 0 1 0 14 24.8 1.3 1.3 0 1 0 14 22.200Z',
	/** Mount Fuji, with its snow. */
	fuji: 'M2 33 14.8 12Q19 9.5 23.2 12L36 33ZM15.8 14 11.5 21.2 15 19.5 17 23 19.5 19 22 23 23.5 19.5 26.7 21.5 22.2 14Q19 12 15.8 14Z'
};

function Stencil({ of, ...place }: Place & { of: keyof typeof STENCILS }) {
	return (
		<Sticker {...place} width={38} height={38}>
			<path d="M0 0h38v38H0Z" fill={PAINT} />
			<path d={STENCILS[of]} fill="#33325a" fillRule="evenodd" />
		</Sticker>
	);
}

/* ---------- barrels of sake, one over the other ---------- */

const BARRELS = [
	{ word: '酒', name: 'SAKE', band: '#c8322b' },
	{ word: '月', name: 'MOON', band: '#2f6d4a' },
	{ word: '桜', name: 'BLOSSOM', band: '#d9779c' },
	{ word: '山', name: 'MOUNTAIN', band: '#2f6d4a' },
	{ word: '夢', name: 'DREAM', band: '#3b78a8' },
	{ word: '寿', name: 'LONG LIFE', band: '#c8322b' }
];

function Barrels(place: Place) {
	return (
		<Sticker {...place} width={174} height={90}>
			{BARRELS.map(({ word, name, band }, i) => (
				<g
					key={word}
					className={i < 3 ? styles.upper : undefined}
					transform={`translate(${(i % 3) * 58} ${i < 3 ? 0 : 45})`}
				>
					<path
						d="M6 1H50Q57.5 22 50 43H6Q-1.5 22 6 1Z"
						fill="#ece5d3"
						stroke={INK}
						strokeWidth="2"
					/>
					<path
						d="M4 12.500H52M2.8 17.500H53.200M2.4 22.500H53.600M2.8 27.500H53.200M4 32.500H52"
						stroke="#d2c8ae"
						strokeWidth="1"
					/>
					<path d="M6.3 2H49.700L51.8 9Q28 13 4.2 9Z" fill={band} />
					<path
						d="M9 14.500V30.500M12 14.500V26.500M47 14.500V30.500M44 14.500V26.5"
						stroke={band}
						strokeWidth="1.4"
						strokeDasharray="2.2 1"
					/>
					<text
						lang="ja"
						x="28"
						y="31"
						textAnchor="middle"
						fontFamily={DELA}
						fontWeight="400"
						fontSize="21"
						fill={INK}
					>
						{word}
					</text>
					<text
						x="28"
						y="39.5"
						textAnchor="middle"
						fontFamily={ZEN}
						fontWeight="900"
						fontSize="6.5"
						fill={INK}
					>
						{name}
					</text>
				</g>
			))}
		</Sticker>
	);
}

/* ---------- the paper slips that pilgrims leave ---------- */

const SLIPS = [
	{ word: '電車', name: 'TRAIN', paper: '#f1ebdc', ink: INK },
	{ word: '音楽', name: 'MUSIC', paper: '#b92b27', ink: '#fdf3dc' },
	{ word: '東京', name: 'TOKYO', paper: '#23213c', ink: '#f1ebdc' }
];

function Slips(place: Place) {
	return (
		<Sticker {...place} width={96} height={72}>
			{SLIPS.map(({ word, name, paper, ink }, i) => (
				<g
					key={word}
					transform={`translate(${i * 33} ${[3, 0, 5][i]})`}
					fill={ink}
					textAnchor="middle"
				>
					<path d="M0 0H29V66H0Z" fill={paper} />
					<path d="M2 2H27V64H2Z" fill="none" stroke={ink} strokeWidth="1.5" />
					<g lang="ja" fontFamily={DELA} fontWeight="400" fontSize="20">
						<text x="14.5" y="24">
							{word[0]}
						</text>
						<text x="14.5" y="46">
							{word[1]}
						</text>
					</g>
					<text x="14.5" y="58" fontFamily={ZEN} fontWeight="900" fontSize="7">
						{name}
					</text>
				</g>
			))}
		</Sticker>
	);
}

/* ---------- from China ---------- */

/** Fortune, on the red diamond that goes up on every door for the new year. */
function Fortune(place: Place) {
	return (
		<Sticker {...place} width={64} height={64}>
			<path d="M32 1 63 32 32 63 1 32Z" fill="#c4281f" />
			<path d="M32 6.5 57.5 32 32 57.5 6.5 32Z" fill="none" stroke="#f0bf4c" strokeWidth="1.8" />
			<text
				lang="zh"
				x="32"
				y="39"
				textAnchor="middle"
				fontFamily={DELA}
				fontWeight="400"
				fontSize="25"
				fill="#f0bf4c"
			>
				福
			</text>
			<text
				x="32"
				y="48"
				textAnchor="middle"
				fontFamily={ZEN}
				fontWeight="900"
				fontSize="6.5"
				fill="#f0bf4c"
			>
				LUCK
			</text>
		</Sticker>
	);
}

const MANE = '#e5b93f';
const SKIN = '#1d4a41';

/** As those painted on shutters, with its pearl in its claws. Its body goes on behind the pillar. */
function Dragon(place: Place) {
	return (
		<Sticker {...place} width={132} height={140}>
			<g stroke={INK} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
				<path
					d="M77.3 31.1L75.2 16.5L65.7 27.6L60.8 13.6L54.5 26.7L46.6 14.2L44.1 28.3L33.3 18.3L34.7 32.5L21.8 25.4L26.9 38.6L12.6 34.8L20.7 46.2L6 45.5L16.3 54.9L1.7 56.9L13.5 64.3L-0.6 68.8L12.4 74L-0.8 80.8L12.9 84L1 92.7L14.9 93.2L4.2 103.4L18.5 102.4L10.2 114.6L24.1 110.6L18.6 124.3L31.4 117.4L28.8 132L40.1 122.9L40 137.7L50.1 127.3L51.9 141.9L61.3 130.6L64.6 145L73.9 133.2L78.3 147.3L87.9 135.1L93.1 148.9L103.5 136.4L109.3 149.9L120.8 137.2L127.1 150.5L139.6 141.5L139.8 134.5L122.4 134.2L106.5 133.5L92 132.5L78.9 130.9L67.1 128.9L56.4 126.2L47 122.9L38.6 118.7L31.4 113.6L25.4 107.5L20.8 100.4L17.8 92.5L15.9 84.3L15.3 75.7L16 67.1L18 58.8L21.4 51.1L26 44.1L31.9 38.1L39.1 33.5L47.4 30.6L56.5 29.6L66.1 30.7L76.2 33.9Z"
					fill={MANE}
				/>
				<path
					d="M78.7 27.3L67.3 23.8L56.2 22.6L45.6 23.8L35.8 27.3L27.3 32.8L20.4 39.8L15.1 47.9L11.3 56.8L9.1 66.1L8.3 75.7L9 85.4L11.1 94.3L14.6 103.5L19.9 111.8L26.8 118.9L34.9 124.7L44.1 129.2L54.3 132.8L65.4 135.7L77.7 137.8L91.2 139.4L105.9 140.5L122.1 141.2L139.6 141.5L140.4 114.5L123.5 113.5L108.3 112.1L94.7 110.3L82.8 108.3L72.5 105.8L64 103.2L57.1 100.3L51.9 97.3L48.2 94.4L45.7 91.6L44.1 88.9L42.9 85.7L41.6 80.3L41.1 75.5L41.3 70.7L42.1 66.2L43.5 62.1L45.3 58.7L47.5 55.9L50 53.7L53.1 52.1L57.2 51.2L62.5 51.2L69.3 52.7Z"
					fill={SKIN}
				/>
				<path
					d="M62.5 52.5Q58.2 48.5 63.7 46.2M63.7 46.1Q59.4 42.1 64.9 39.8M64.9 39.7Q60.5 35.7 66 33.4M58 49.1Q53 45.9 58 42.7M58 42.1Q53 38.9 58.1 35.7M54.4 52.4Q48.9 50.2 53.2 46.1M53.1 46Q47.6 43.8 51.9 39.7M51.9 39.6Q46.4 37.4 50.7 33.4M50.3 50.5Q44.5 49.5 47.8 44.6M47.6 44Q41.8 43 45.2 38.1M48.9 54.6Q43 54.8 45.4 49.3M45.3 49.2Q39.4 49.4 41.7 43.9M41.7 43.8Q35.7 44 38.1 38.5M44.6 54.4Q38.8 55.6 40.1 49.8M39.6 49.4Q33.8 50.6 35.1 44.9M44.6 58.9Q39.1 61.2 39.4 55.2M39.3 55.2Q33.8 57.4 34.1 51.5M34 51.4Q28.5 53.7 28.8 47.7M40.1 60.6Q35.1 63.7 34.4 57.8M33.9 57.5Q28.8 60.6 28.1 54.7M41.4 65.5Q36.8 69.3 35.3 63.5M35.2 63.5Q30.6 67.3 29.1 61.5M29 61.5Q24.5 65.3 23 59.5M37.5 68.9Q33.4 73.3 31.2 67.8M30.6 67.7Q26.6 72.1 24.3 66.6M40 73.7Q36.5 78.5 33.6 73.4M33.5 73.4Q30 78.2 27.1 73.1M27 73.1Q23.5 77.9 20.6 72.8M37 78.3Q34.3 83.5 30.7 78.8M30.1 78.8Q27.3 84.1 23.7 79.4M40.7 82.3Q38.6 87.9 34.4 83.7M34.3 83.7Q32.2 89.3 28.1 85.1M28 85.1Q25.9 90.6 21.7 86.4M39.1 87.8Q37.5 93.6 33 89.8M32.4 90Q30.9 95.7 26.3 91.9M43.1 89.8Q42.6 95.7 37.4 92.7M37.3 92.8Q36.8 98.7 31.7 95.7M31.6 95.8Q31.1 101.7 25.9 98.7M42.4 94.1Q42.9 100 37.3 98M36.8 98.4Q37.3 104.3 31.8 102.3M47 94.7Q48.5 100.5 42.6 99.4M42.6 99.5Q44.1 105.2 38.2 104.2M38.2 104.3Q39.7 110 33.8 109M48.4 99.7Q50.8 105.1 44.8 105M44.5 105.5Q46.8 110.9 40.9 110.8M54.3 99.7Q57.3 104.8 51.4 105.4M51.4 105.5Q54.4 110.6 48.5 111.2M48.4 111.3Q51.4 116.4 45.5 117M58.7 104.9Q62.2 109.7 56.3 110.9M56.1 111.4Q59.6 116.2 53.8 117.4M66.4 104.3Q70.3 108.8 64.6 110.5M64.5 110.6Q68.4 115.1 62.7 116.7M62.7 116.8Q66.6 121.3 60.9 122.9M73.6 109.3Q77.8 113.5 72.2 115.5M72.1 116.1Q76.3 120.3 70.7 122.4M83.4 108.1Q87.8 112.1 82.3 114.5M82.3 114.6Q86.7 118.5 81.2 120.9M81.2 121Q85.6 125 80.2 127.3M93.4 112.6Q97.9 116.4 92.6 119M92.5 119.6Q97.1 123.4 91.7 125.9M105.3 110.9Q110 114.5 104.7 117.3M104.7 117.4Q109.4 121 104.1 123.7M104.1 123.8Q108.8 127.5 103.6 130.2M117.9 114.8Q122.7 118.3 117.5 121.2M117.5 121.8Q122.3 125.3 117.1 128.2"
					fill="none"
					stroke="#7fb3a2"
					strokeWidth="1"
				/>
				{/* The arm, and the pearl it holds. */}
				<path d="M36 84Q46 99 68 97L80 88 90 95 80 107Q54 116 38 102Z" fill={SKIN} />
				<circle cx="93" cy="86" r="11" fill="#f4f6fb" />
				<path d="M87 90Q93 95 99 89" fill="none" stroke="#a9b2c8" />
				<path d="M78 95Q76 86 82 82L87 87 84 93ZM85 100Q88 92 94 91L96 97 90 102Z" fill={SKIN} />
				{/* Its horns, and the hair behind the jaw. */}
				<path d="M62 18Q49 11 48-2 57 7 70 11ZM76 12Q67 5 68-7 75 4 85 8Z" fill="#7a5640" />
				<path
					d="M72 14 53 11 60 20 44 20 54 29 39 33 53 38 41 47 56 47 49 58 63 53 61 66 72 57 80 50Z"
					fill={MANE}
				/>
				{/* The mouth, between its two jaws. */}
				<path d="M72 38 116 38 106 56Q88 62 72 52Z" fill="#a3242e" />
				<path d="M68 45Q82 60 106 51 112 54 108 59 88 68 70 58Z" fill={SKIN} />
				<path d="M74 60 77 69 82 63 87 71 91 64 97 69 100 61Q86 66 74 60Z" fill={MANE} />
				<path
					d="M62 20Q74 6 90 11 98 14 102 22 109 20 116 23 124 28 121 37 115 43 105 40 90 44 78 38 70 43 62 35Z"
					fill={SKIN}
				/>
				<path
					d="M84 42 87 49 90 43ZM106 40 109.5 49 113 42ZM95 55 98 47.5 101 53.5ZM80 54 82 47 86 55Z"
					fill="#fff"
					strokeWidth="1"
				/>
				<path d="M73 18 89 12 99 18 94 21 83 20Z" fill={MANE} />
				<path d="M79 23Q88 18 95 23 91 31 81 29Z" fill="#fff" />
				<circle cx="89" cy="24.5" r="2.4" fill={INK} stroke="none" />
				<path d="M113 28Q117 26 118 30" fill="none" />
				<g fill="none" stroke={MANE} strokeWidth="2.2">
					<path d="M119 31Q132 26 129 13T119 0" />
					<path d="M106 43Q123 47 125 60T115 76" />
				</g>
			</g>
		</Sticker>
	);
}

/* ---------- a plum tree in bloom ---------- */

const BLOSSOMS = [
	{ x: 34, y: 30, r: 11, fill: '#f6f7fb', turn: 10 },
	{ x: 55, y: 41, r: 12, fill: '#e58fb0', turn: 40 },
	{ x: 74, y: 27, r: 10, fill: '#b5262d', turn: 0 },
	{ x: 80, y: 54, r: 13, fill: '#f6f7fb', turn: 25 },
	{ x: 103, y: 62, r: 11, fill: '#e58fb0', turn: 60 },
	{ x: 100, y: 38, r: 9, fill: '#e58fb0', turn: 15 },
	{ x: 126, y: 80, r: 12, fill: '#f6f7fb', turn: 5 },
	{ x: 141, y: 62, r: 10, fill: '#b5262d', turn: 30 }
];
/** Not open yet. */
const BUDS = [
	{ x: 8, y: 22, fill: '#e58fb0' },
	{ x: 16, y: 36, fill: '#b5262d' },
	{ x: 62, y: 8, fill: '#f6f7fb' },
	{ x: 79, y: 8, fill: '#e58fb0' },
	{ x: 112, y: 14, fill: '#e58fb0' },
	{ x: 148, y: 34, fill: '#f6f7fb' },
	{ x: 66, y: 74, fill: '#b5262d' },
	{ x: 52, y: 66, fill: '#e58fb0' }
];

function Plum(place: Place) {
	return (
		<Sticker {...place} width={176} height={112}>
			<g fill="none" strokeLinecap="round" strokeLinejoin="round">
				<path
					d="M176 104Q150 100 134 88M100 60Q80 48 56 40T8 24M78 48Q76 24 64 10M75 24 79 10M104 62Q98 38 112 16M134 88Q148 66 148 36M84 52Q74 66 54 66M24 29 16 35"
					stroke="#7d8599"
					strokeWidth="2.5"
				/>
				<path d="M176 104Q150 102 134 88T100 60" stroke="#7d8599" strokeWidth="6.5" />
				<path d="M172 101Q150 98 136 87T104 61" stroke="#b9c0d0" strokeWidth="1.5" />
			</g>
			{BUDS.map(({ x, y, fill }) => (
				<ellipse key={x} cx={x} cy={y} rx="3.6" ry="4.6" fill={fill} />
			))}
			{BLOSSOMS.map(({ x, y, r, fill, turn }) => (
				<g key={x} transform={`translate(${x} ${y}) rotate(${turn}) scale(${r / 10})`}>
					{[0, 72, 144, 216, 288].map((angle) => (
						<ellipse
							key={angle}
							cy="-5.6"
							rx="4.3"
							ry="4.9"
							fill={fill}
							stroke="#2a2746"
							strokeWidth="0.6"
							transform={`rotate(${angle})`}
						/>
					))}
					<path
						d="M0 0V-5.500M0 0 5.2-1.700M0 0 3.2 4.500M0 0-3.2 4.500M0 0-5.2-1.7"
						stroke="#2a2746"
						strokeWidth="0.8"
						strokeLinecap="round"
					/>
					<circle r="2" fill="#f2a65a" />
				</g>
			))}
		</Sticker>
	);
}

/**
 * What people have been leaving on the wall, all of it drawn for it. The high ones go where the signs leave
 * room; the low ones show whole when the platform is empty.
 */
export function Stickers() {
	return (
		<div className={styles.stickers}>
			<Dragon x={391} y={38} />
			<Fortune x={564} y={42} tilt={-4} />
			<Plum x={656} y={34} />
			<Barrels x={18} y={4} low />
			<Slips x={262} y={8} low />
			<Stencil of="torii" x={600} y={58} low />
			<Stencil of="rabbit" x={720} y={58} low />
			<Stencil of="fuji" x={400} y={-2} low />
			<Stencil of="fox" x={640} y={-2} low />
			<Stencil of="torii" x={760} y={-2} low />
			<Barrels x={910} y={4} low />
		</div>
	);
}
