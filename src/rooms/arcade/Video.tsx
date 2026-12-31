'use client';

import { useRef, useState } from 'react';
import type { Site } from '@content/schema.ts';
import { Brand } from '@/ui/Brand.tsx';
import { Caption } from '@/ui/Caption.tsx';
import { Player } from './Player.tsx';
import styles from './Video.module.css';

/** Widths of the lines of code on the screen, and which ones are under review. */
const CODE = [62, 44, 78, 30, 55, 70, 38, 84, 48, 66, 26, 58];

/** What the tip of the button says, and how its name starts. */
const PLAY = 'Play the video';

/** A link to YouTube that turns into the player: nothing from YouTube loads before that. */
export function Video({ video }: { video: Site['video'] }) {
	const [playing, setPlaying] = useState(false);
	const returning = useRef(false);
	if (playing) {
		return (
			<Player
				video={video}
				onClose={() => {
					// Whoever was in the player goes back to the button that opened it.
					const { activeElement: here } = document;
					returning.current = !!here?.closest('[data-room=video]');
					setPlaying(false);
				}}
			/>
		);
	}
	return (
		<>
			<div className={styles.screen} aria-hidden="true">
				<div className={`loop ${styles.code}`}>
					{[...CODE, ...CODE].map((width, i) => (
						<span key={i} style={{ width: `${width}%` }} />
					))}
				</div>
			</div>
			<a
				ref={(link) => {
					if (link && returning.current) link.focus({ preventScroll: true });
					returning.current = false;
				}}
				href={`https://www.youtube.com/watch?v=${video.id}`}
				target="_blank"
				rel="noreferrer"
				aria-label={`${PLAY}: ${video.title}`}
				className={styles.play}
				onClick={(event) => {
					if (event.metaKey || event.ctrlKey || event.shiftKey) return;
					event.preventDefault();
					setPlaying(true);
				}}
			>
				<span className={styles.button}>
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<path d="M8 4.5v15l12-7.5Z" fill="currentColor" />
					</svg>
				</span>
				<span className={styles.tip}>
					<span>{PLAY}</span>
				</span>
			</a>
			<Caption
				small
				title="On repeat"
				mark={<Brand id="youtube" badge />}
				text={
					<>
						{video.title}
						<br />
						by {video.author}
					</>
				}
			/>
		</>
	);
}
