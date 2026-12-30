'use client';

import { useState } from 'react';
import type { Site } from '@content/schema.ts';
import { Caption } from '@/ui/Caption.tsx';
import styles from './Video.module.css';

/** Widths of the lines of code on the screen, and which ones are under review. */
const CODE = [62, 44, 78, 30, 55, 70, 38, 84, 48, 66, 26, 58];

/** A link to YouTube that turns into the player: nothing from YouTube loads before that. */
export function Video({ video }: { video: Site['video'] }) {
	const [playing, setPlaying] = useState(false);
	if (playing) {
		return (
			<iframe
				ref={(player) => player?.focus()}
				src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1`}
				title={video.title}
				allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
				className={styles.player}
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
				href={`https://www.youtube.com/watch?v=${video.id}`}
				target="_blank"
				rel="noreferrer"
				aria-label={`Play ${video.title}`}
				className={styles.play}
				onClick={(event) => {
					if (event.metaKey || event.ctrlKey || event.shiftKey) return;
					event.preventDefault();
					setPlaying(true);
				}}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<path d="M8 4.5v15l12-7.5Z" fill="currentColor" />
				</svg>
			</a>
			<Caption
				small
				title="On repeat"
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
