'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { buzz } from '@/lib/haptics.ts';
import { useAfter } from '@/lib/use-after.ts';
import { whenNear } from '@/motion/near.ts';
import { Caption } from '@/ui/Caption.tsx';
import { Pill } from '@/ui/Go.tsx';
import { boxOf } from './box.ts';
import styles from './Turntable.module.css';

/** How long the record takes to fly to the crowd (ms). */
const TOSS = 360;
/** The label of a record while its cover is on the way. */
const PAPERS = ['var(--coral)', 'var(--mustard)', 'var(--teal)', 'var(--pink)', 'var(--grape)'];

type Song = { id: string; title: string; artist: string; cover: string };
/** The record that waits its turn, and how to take another one out. */
type Box = { next: Song; take: () => Song };

/**
 * The record of the playlist, and behind it a box with its songs. It spins with the hand (stage.scene.ts),
 * and a touch throws it to the crowd and puts another one on, any of them.
 */
export function Turntable({
	cover,
	title,
	line,
	children
}: {
	cover: string;
	title: string;
	line: string;
	children: ReactNode;
}) {
	const [song, setSong] = useState<Song>();
	const [box, setBox] = useState<Box>();
	const [played, setPlayed] = useState(0);
	const [tossed, setTossed] = useState(false);
	/** The stage also changes records by itself, and nobody asked to hear about those. */
	const [asked, setAsked] = useState(false);
	const deck = useRef<HTMLDivElement>(null);

	// The box is heavy: it only comes for whoever comes down to the club.
	useEffect(() => {
		let gone = false;
		const open = async () => {
			await whenNear(deck.current!);
			const { default: songs } = await import('@content/playlist.json');
			if (gone) return;
			const take = boxOf<Song>(songs);
			setBox({ take, next: take() });
		};
		// Without a connection, the record of the playlist goes on.
		open().catch(() => {});
		return () => {
			gone = true;
		};
	}, []);

	const putOn = () => {
		if (!box) return;
		setTossed(false);
		setPlayed(played + 1);
		setSong(box.next);
		setBox({ ...box, next: box.take() });
	};
	useAfter(TOSS, tossed, putOn);

	const change = (byHand: boolean) => {
		if (!box) return;
		if (byHand) buzz(8);
		setAsked(byHand);
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) putOn();
		else setTossed(true);
	};

	return (
		<>
			{/* The button below does the same for whoever does not use a mouse or a finger. */}
			<div
				ref={deck}
				data-deck
				className={styles.deck}
				aria-hidden="true"
				onClick={({ nativeEvent }) => change(nativeEvent.isTrusted)}
			>
				<span className={`loop ${styles.halo}`} />
				<span className={styles.plate} />
				<div
					data-disc
					className={`${styles.disc} ${tossed ? styles.tossed : played > 0 ? styles.put : ''}`}
				>
					<div data-rotor className={`loop ${styles.vinyl}`}>
						{/* The next one waits here, so its cover is never late. */}
						{[song, box?.next].map((record, i) =>
							record || i === 0 ? (
								<span
									key={record?.id ?? 'playlist'}
									data-label={record?.id ?? 'playlist'}
									className={styles.label}
									style={{ background: PAPERS[(played + i) % PAPERS.length], opacity: 1 - i }}
								>
									<Image
										src={record ? `https://i.scdn.co/image/${record.cover}` : cover}
										alt=""
										fill
										sizes="120px"
										className={styles.cover}
									/>
								</span>
							) : null
						)}
					</div>
					<span className={styles.shine} />
				</div>
				<svg viewBox="0 0 250 250" className={styles.table}>
					<g data-arm className={tossed ? `${styles.arm} ${styles.up}` : styles.arm}>
						<path d="M263 6v18" stroke="#8d7bb5" strokeWidth="15" strokeLinecap="round" />
						<path
							d="M263 26 254 122q-1 13-11 21l-33 27"
							fill="none"
							stroke="#1b1230"
							strokeWidth="10"
							strokeLinecap="round"
						/>
						<path
							d="M263 26 254 122q-1 13-11 21l-33 27"
							fill="none"
							stroke="#e9e1f7"
							strokeWidth="5.5"
							strokeLinecap="round"
						/>
						<path
							d="m219 158 9 11-19 17-11-13Z"
							fill="#ff2e93"
							stroke="#1b1230"
							strokeWidth="2.5"
						/>
					</g>
					<circle cx="263" cy="28" r="14" fill="#3b2d58" stroke="#8d7bb5" strokeWidth="3" />
					<circle cx="263" cy="28" r="5" fill="#e9e1f7" />
				</svg>
				<p data-now className={styles.now}>
					{song ? (
						<>
							<b>{song.title}</b> <span>by {song.artist}</span>
						</>
					) : (
						'Spin me, or tap for a song'
					)}
				</p>
			</div>
			<p role="status" className="sr-only">
				{asked && (song ? `Now playing: ${song.title}, by ${song.artist}` : 'The whole playlist')}
			</p>
			<Caption title={title} text={<span lang="es">{line}</span>}>
				{children}
				<Pill onClick={() => change(true)}>Next record</Pill>
			</Caption>
		</>
	);
}
