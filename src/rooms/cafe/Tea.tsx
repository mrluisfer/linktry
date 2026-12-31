import type { ReactNode } from 'react';
import type { RoomProps } from '@/rooms/types.ts';
import { Brand } from '@/ui/Brand.tsx';
import { Caption } from '@/ui/Caption.tsx';
import { CatFace } from '@/ui/CatFace.tsx';
import { Go } from '@/ui/Go.tsx';
import { CopyEmail } from './CopyEmail.tsx';
import styles from './Tea.module.css';

const IRON = 'M288 140c-26 6-34 26-30 42 3 16 16 28 32 28h56c16 0 29-12 32-28 4-16-4-36-30-42Z';
const BOWL = 'M-32 0c0 22 8 40 19 42h26c11-2 19-20 19-42Z';

/** What there is to talk about, and it all lives in this building. Each cup says two, by turns. */
const TOPICS: ReactNode[] = [
	<path
		key="code"
		d="m-15 85 10 10-10 10M2 106h14"
		fill="none"
		stroke="var(--ink)"
		strokeWidth="5.5"
		strokeLinecap="round"
		strokeLinejoin="round"
	/>,
	<g key="football" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round">
		<circle cy="95" r="14.5" fill="#fff" />
		<path d="M0 88.5l6.5 4.7-2.5 7.6h-8l-2.5-7.6Z" fill="var(--ink)" />
		<path d="M0 88v-7M6.5 93.2l6.5-2M4 101l4 5.5M-4 101l-4 5.5M-6.5 93.2l-6.5-2" />
	</g>,
	<g key="cat" transform="translate(-22.5 82) scale(1.25)">
		<CatFace />
	</g>,
	<g key="music" fill="var(--ink)">
		<path d="M-7 104V86l17-4v18" fill="none" stroke="var(--ink)" strokeWidth="4.5" />
		<ellipse cx="-11.5" cy="104" rx="6.5" ry="5" />
		<ellipse cx="5.5" cy="100" rx="6.5" ry="5" />
	</g>
];

/** Two cups and the pot between a conversation: the tea lasts as long as there is something to say. */
export function Tea({ site }: RoomProps) {
	return (
		<>
			{/* Moved by tea.scene.ts, which knows these coordinates. */}
			<svg
				className={styles.table}
				viewBox="0 0 420 228"
				preserveAspectRatio="xMidYMax meet"
				aria-hidden="true"
			>
				<defs>
					<clipPath id="tea-window">
						<circle cx="318" cy="112" r="94" />
					</clipPath>
					<clipPath id="tea-mouth">
						<ellipse rx="28.5" ry="8" />
					</clipPath>
					<clipPath id="tea-fall">
						<path d="M-12 131h24v35q-12 7-24 0Z" />
					</clipPath>
					<linearGradient id="tea-iron" x1="0" y1="0" x2="0" y2="1">
						<stop stopColor="#4a3f63" />
						<stop offset=".6" stopColor="#1b1626" />
					</linearGradient>
				</defs>

				<path fill="#3c7d63" d="M-900-400h2220v600H-900Z" />
				{/* The rail of the wall, for the rooms with height to spare. */}
				<path fill="#7a4527" d="M-900-34h2220v10H-900Z" />
				<g clipPath="url(#tea-window)">
					<path fill="#ffe7ad" d="M220 10h200v210H220Z" />
					<Bamboo />
				</g>
				<circle cx="318" cy="112" r="94" fill="none" stroke="#7a4527" strokeWidth="7" />

				<path fill="#d08a4e" d="M-900 200h2220v28H-900Z" />
				<path fill="#e6a868" d="M-900 200h2220v3H-900Z" />
				{/* The edge of the table goes on down to the floor: the words are written on it. */}
				<path fill="#7a4527" d="M-900 228h2220v400H-900Z" />
				<path fill="#5f331b" d="M-900 228h2220v5H-900Z" />
				<g fill="none" stroke="#693a20" strokeWidth="2.5" strokeLinecap="round">
					<path d="M-60 252q190-9 330 0t250-3M150 268q120 10 330-2M-40 344q160 8 260 0t290 4" />
					<path d="M292 306c0-9 17-14 38-14s40 5 40 14-19 14-40 14-38-5-38-14ZM310 306c0-4 9-6 20-6s21 2 21 6-10 6-21 6-20-2-20-6Z" />
					<path d="M250 306c0-19 34-28 80-28s96 6 190 20M250 306c0 19 34 28 80 28s96-6 190-20" />
				</g>

				{[66, 160].map((x, side) => (
					<g key={x} transform={`translate(${x} 166)`}>
						<ellipse cx="4" cy="46" rx="27" ry="4.5" fill="#1b1626" fillOpacity=".3" />
						<g data-cup={side}>
							<Steam />
							<path d="M-14 40h28l-2 6h-24Z" fill="#3f7a55" />
							<path d={BOWL} fill="#62a878" />
							<path
								d="M-32 0c0 6 .5 12 2 17 5 7 9 2 13 4s6 7 11 5 6-6 11-4 6 6 11 3 8-3 14-8c1.5-5 2-11 2-17Z"
								fill="#a5dba2"
							/>
							<path
								d="M-25 13c1 8 4 15 8 20"
								fill="none"
								stroke="#fff"
								strokeWidth="3.5"
								strokeLinecap="round"
								opacity=".6"
							/>
							<ellipse rx="32" ry="10" fill="#dcf5cb" />
							<g clipPath="url(#tea-mouth)">
								<ellipse rx="28.5" ry="8" fill="#2c6049" />
								<g data-tea transform="translate(0 2)">
									<ellipse rx="28.5" ry="8" fill="#d3d83f" />
									<path
										d="M-20-2q8-4 18-4"
										fill="none"
										stroke="#f6f7b0"
										strokeWidth="2"
										strokeLinecap="round"
									/>
									{[0, 1].map((ring) => (
										<ellipse
											key={ring}
											data-ring
											rx="26"
											ry="7"
											fill="none"
											stroke="#f6f7b0"
											strokeWidth="2"
											opacity="0"
										/>
									))}
								</g>
							</g>
						</g>
					</g>
				))}

				{/* It falls into whichever cup is having its turn. */}
				<g data-fall>
					<g clipPath="url(#tea-fall)">
						<g data-stream transform="translate(0 -96)">
							<g className={`loop ${styles.stream}`}>
								<path
									fill="#c3cb35"
									d="M-2.5 90q1.5 6 0 12t0 12 0 12 0 12 0 12 0 12 0 12 0 12h5q-1.5-6 0-12t0-12 0-12 0-12 0-12 0-12 0-12 0-12Z"
								/>
								<path fill="#f0f29a" d="M-1.2 90h1.6v96h-1.6Z" />
							</g>
						</g>
					</g>
				</g>

				<path fill="#ff5c39" d="M272 207h96q4 0 4 3.5t-4 3.5h-96q-4 0-4-3.5t4-3.5Z" />
				<g data-pot>
					<g data-breath transform="translate(236 136) scale(.62)">
						<Steam />
					</g>
					<path
						data-handle
						d="M281 150c-10-54 12-80 37-80s47 26 37 80"
						fill="none"
						stroke="#1b1626"
						strokeWidth="8"
						strokeLinecap="round"
					/>
					<path
						d="M268 188c-20-3-22-21-36-34q-3-4 0-6l5-4q4-3 7 1c8 9 13 15 28 15Z"
						fill="#2a2338"
					/>
					<path d={IRON} fill="url(#tea-iron)" />
					{/* Arare: the grains of rice on every iron pot. */}
					<g
						fill="none"
						stroke="#655886"
						strokeWidth="4.4"
						strokeLinecap="round"
						strokeDasharray="0 10.5"
					>
						<path d="M283 156q35 6 71 0" />
						<path d="M273 165q45 8 92 0" />
						<path d="M270 175q48 8 98 0" />
						<path d="M275 185q43 8 88 0" />
					</g>
					<path
						d="M266 184c-3-14 4-28 20-34"
						fill="none"
						stroke="#a99fcb"
						strokeWidth="3.5"
						strokeLinecap="round"
					/>
					<g className={`loop ${styles.lid}`}>
						<path d="M285 142c3-15 63-15 66 0Z" fill="#2a2338" />
						<path d="M315 131v-6h6v6Z" fill="#1b1626" />
						<circle cx="318" cy="121" r="7" fill="#4a3f63" />
					</g>
					<path d="M283 142h70" stroke="#655886" strokeWidth="4" strokeLinecap="round" />
				</g>

				<g data-talk>
					{TOPICS.map((topic, i) => (
						<g key={i} transform={`translate(${i % 2 ? 160 : 66} ${i % 2 ? 0 : 6})`}>
							<g data-word visibility={i > 1 ? 'hidden' : undefined}>
								<path
									fill={i % 2 ? 'var(--lime)' : 'var(--cream)'}
									d="M-15 70h30a24.5 24.5 0 0 1 0 49H9L0 133-9 119h-6a24.5 24.5 0 0 1 0-49Z"
								/>
								<g data-dots fill="var(--ink)" visibility="hidden">
									<circle cx="-14" cy="95" r="4.5" />
									<circle cy="95" r="4.5" />
									<circle cx="14" cy="95" r="4.5" />
								</g>
								<g data-topic>{topic}</g>
							</g>
						</g>
					))}
				</g>
			</svg>
			<button type="button" data-pour aria-label="Pour more tea" className={styles.touch} />
			<Caption title="Let's talk.">
				<Go href={`mailto:${site.email}`} tone="mustard">
					<Brand id="gmail" />
					Email me
				</Go>
				<CopyEmail email={site.email} />
			</Caption>
			<p role="status" data-served className="sr-only" />
		</>
	);
}

/** What grows out there, against the paper of the window. */
function Bamboo() {
	return (
		<>
			<g className={`loop ${styles.bamboo}`} fill="none" stroke="#a9c46c" strokeWidth="9">
				<path strokeDasharray="42 3" d="M246 230q-8-110 4-230" />
				<path strokeDasharray="34 3" d="M392 230q-14-120 2-230" />
				<g fill="#a9c46c" stroke="none">
					<path d="M248 62q26-10 40 8-26 6-40-8ZM248 60q12-26 36-24-10 24-36 24ZM246 104q-20-2-26 14 18 2 26-14Z" />
				</g>
			</g>
			<g className={`loop ${styles.leaves}`} fill="#7fa650">
				<path d="M388 44q-34-8-50 16 32 6 50-16ZM388 42q-24-26-52-14 20 22 52 14ZM388 46q-18 14-14 38 20-14 14-38ZM384 104q-24-2-32 16 24 4 32-16Z" />
			</g>
		</>
	);
}

function Steam() {
	return (
		<g fill="none" stroke="#fff1d9" strokeWidth="5" strokeLinecap="round">
			{[-10, 8].map((x) => (
				<path key={x} className={`loop ${styles.steam}`} d={`M${x}-12c-10-12 10-18 0-30`} />
			))}
		</g>
	);
}
