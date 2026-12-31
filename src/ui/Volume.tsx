import type { CSSProperties } from 'react';
import { buzz } from '@/lib/haptics.ts';
import { speakerPath } from './speaker-path.ts';
import styles from './Volume.module.css';

/** `volume` goes from 0 to 100, and stays where it was while muted. */
export type Loudness = { volume: number; muted: boolean };

/** Where the sound comes back to when the volume was taken all the way down. */
const AUDIBLE = 50;

/**
 * A button that mutes, and the volume behind it: it opens after a second with the mouse on the button,
 * or at once with the keyboard. Phones have buttons of their own for that.
 */
export function Volume({
	of: thing,
	volume,
	muted,
	opens,
	className,
	onChange
}: Loudness & {
	/** What sounds, for the name of the button: "the video". */
	of: string;
	opens: 'up' | 'down';
	/** The looks of the button. The panel takes its color from `--panel`. */
	className?: string;
	onChange: (next: Loudness) => void;
}) {
	const silent = muted || volume === 0;
	const level = silent ? 0 : volume;
	return (
		<div className={styles.sound}>
			<button
				type="button"
				aria-label={silent ? `Unmute ${thing}` : `Mute ${thing}`}
				className={className}
				onClick={() => {
					buzz(8);
					onChange(silent ? { muted: false, volume: volume || AUDIBLE } : { muted: true, volume });
				}}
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
					<path d={speakerPath(silent ? 0 : volume < 50 ? 1 : 2)} />
				</svg>
			</button>
			<div
				data-volume
				className={`${styles.panel} ${styles[opens]}`}
				style={{ '--at': level / 100 } as CSSProperties}
			>
				<input
					type="range"
					aria-label="Volume"
					aria-orientation="vertical"
					aria-valuetext={`${level}%`}
					min={0}
					max={100}
					value={level}
					onChange={({ target: { valueAsNumber: next } }) =>
						onChange({ volume: next, muted: muted && next === 0 })
					}
				/>
			</div>
		</div>
	);
}
