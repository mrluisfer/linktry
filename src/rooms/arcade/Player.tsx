'use client';

import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type { Site } from '@content/schema.ts';
import { buzz } from '@/lib/haptics.ts';
import styles from './Player.module.css';
import { embed, HELLO, order, readNews, YOUTUBE, type Order } from './youtube.ts';

const KNOCK_EVERY = 400;

/**
 * The video with three buttons of our own beside it. Beside and not over it: YouTube asks to leave
 * its player uncovered. When the video ends, or with the first button, the room comes back.
 */
export function Player({ video, onClose }: { video: Site['video']; onClose: () => void }) {
	const frame = useRef<HTMLIFrameElement>(null);
	const [playing, setPlaying] = useState(true);
	const [muted, setMuted] = useState(false);
	const [at, setAt] = useState(0);
	const [length, setLength] = useState(Infinity);

	const send = (message: string) => frame.current?.contentWindow?.postMessage(message, YOUTUBE);
	const tell = (what: Order) => {
		buzz(8);
		send(order(what));
	};
	const onMessage = useEffectEvent(({ source, origin, data }: MessageEvent) => {
		if (origin !== YOUTUBE || source !== frame.current?.contentWindow) return;
		const news = readNews(data);
		if (news.ended) return onClose();
		if (news.playing !== undefined) setPlaying(news.playing);
		if (news.muted !== undefined) setMuted(news.muted);
		if (news.at !== undefined) setAt(news.at);
		if (news.length !== undefined) setLength(news.length);
	});
	const knock = useEffectEvent(() => send(HELLO));

	useEffect(() => {
		// It only talks to who says hello, and it may take a while to open the door.
		const timer = setInterval(knock, KNOCK_EVERY);
		const listen = (event: MessageEvent) => {
			if (event.origin === YOUTUBE) clearInterval(timer);
			onMessage(event);
		};
		window.addEventListener('message', listen);
		return () => {
			clearInterval(timer);
			window.removeEventListener('message', listen);
		};
	}, []);

	return (
		<div className={styles.player}>
			<iframe
				ref={frame}
				src={embed(video.id, location.origin)}
				title={video.title}
				allow="autoplay; encrypted-media; picture-in-picture"
				className={styles.screen}
			/>
			<div className={styles.side}>
				<span
					className={styles.progress}
					style={{ transform: `scaleY(${Math.min(1, at / length)})` }}
					aria-hidden="true"
				/>
				<Key label="Close the video" icon="m5 5 14 14M19 5 5 19" onClick={onClose} />
				<Key
					first
					label={playing ? 'Pause the video' : 'Resume the video'}
					icon={playing ? 'M8 5v14M16 5v14' : 'M8 5v14l11-7Z'}
					onClick={() => {
						tell(playing ? 'pauseVideo' : 'playVideo');
						setPlaying(!playing);
					}}
				/>
				<Key
					label={muted ? 'Unmute the video' : 'Mute the video'}
					icon={`M4 9.5v5h3.5L12 19V5L7.5 9.5Z${muted ? 'm12 0 5 5m0-5-5 5' : 'M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11'}`}
					onClick={() => {
						tell(muted ? 'unMute' : 'mute');
						setMuted(!muted);
					}}
				/>
			</div>
		</div>
	);
}

const takeFocus = (key: HTMLButtonElement | null) => key?.focus({ preventScroll: true });

function Key({
	label,
	icon,
	first,
	onClick
}: {
	label: string;
	icon: string;
	/** Takes the focus when the player opens. */
	first?: boolean;
	onClick: () => void;
}) {
	return (
		<button
			ref={first ? takeFocus : undefined}
			type="button"
			aria-label={label}
			className={styles.key}
			onClick={onClick}
		>
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2.6"
				strokeLinecap="round"
				strokeLinejoin="round"
				aria-hidden="true"
			>
				<path d={icon} />
			</svg>
		</button>
	);
}
